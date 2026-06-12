import { Injectable } from '@nestjs/common';
import { MANDATE_REGISTRY, DepartmentMandate } from './constants/mandate-registry';
import { CONTEXTUAL_RULES, PredicateRule } from './constants/contextual-rules';

export interface ScoringResult {
  primaryDepartment: string;
  primaryScore: number;
  secondaryDepartment: string | null;
  secondaryScore: number;
  margin: number;
  matchedKeywords: string[];
  contextualRuleId: string | null;
  contextualRuleReason: string | null;
}

@Injectable()
export class DeterministicRoutingService {
  /**
   * Calculates mandate scores for a given text by matching against a keyword registry.
   * Pure logic, unit-testable.
   */
  calculateScores(text: string): ScoringResult {
    const normalizedText = text.toLowerCase();
    
    const results = MANDATE_REGISTRY.map((mandate) => {
      return this.scoreDepartment(normalizedText, mandate);
    });

    // Sort by score descending
    results.sort((a, b) => b.score - a.score);

    let primary = results[0];
    let secondary = results[1] || null;

    // Apply Contextual Pattern Rules
    const contextualResult = this.applyContextualRules(normalizedText);
    if (contextualResult) {
      primary = {
        code: contextualResult.boost.department,
        score: contextualResult.boost.score,
        matchedKeywords: primary.matchedKeywords, // Keep original keywords
      };
    }

    return {
      primaryDepartment: primary.score > 0 ? primary.code : 'ADMIN',
      primaryScore: primary.score,
      secondaryDepartment: secondary && secondary.score > 0 ? secondary.code : null,
      secondaryScore: secondary ? secondary.score : 0,
      margin: secondary ? primary.score - secondary.score : primary.score,
      matchedKeywords: primary.matchedKeywords,
      contextualRuleId: contextualResult?.id || null,
      contextualRuleReason: contextualResult?.reason || null,
    };
  }

  private applyContextualRules(text: string): PredicateRule | null {
    for (const rule of CONTEXTUAL_RULES) {
      // matchAll: text must contain ALL of these (word boundary matching)
      const matchesAll = rule.matchAll.every((term) => {
        const isDevanagari = /[^\u0000-\u007F]/.test(term);
        if (isDevanagari) return text.includes(term.toLowerCase());
        const regex = new RegExp(`\\b${term.toLowerCase()}\\b`, 'i');
        return regex.test(text);
      });

      if (!matchesAll) continue;

      // matchAny: text must contain at least ONE of these (if defined)
      if (rule.matchAny && rule.matchAny.length > 0) {
        const matchesAny = rule.matchAny.some((term) => {
          const isDevanagari = /[^\u0000-\u007F]/.test(term);
          if (isDevanagari) return text.includes(term.toLowerCase());
          const regex = new RegExp(`\\b${term.toLowerCase()}\\b`, 'i');
          return regex.test(text);
        });
        if (!matchesAny) continue;
      }

      // exclude: text must contain NONE of these (if defined)
      if (rule.exclude && rule.exclude.length > 0) {
        const hasExcluded = rule.exclude.some((term) => {
          const isDevanagari = /[^\u0000-\u007F]/.test(term);
          if (isDevanagari) return text.includes(term.toLowerCase());
          const regex = new RegExp(`\\b${term.toLowerCase()}\\b`, 'i');
          return regex.test(text);
        });
        if (hasExcluded) continue;
      }

      // If we got here, all conditions passed
      return rule;
    }
    return null;
  }

  private scoreDepartment(text: string, mandate: DepartmentMandate) {
    let score = 0;
    const matchedKeywords: string[] = [];

    // 1. Weighted Keywords: Support English, Romanized, and Devanagari with word boundary matching
    mandate.keywords.forEach((kw) => {
      // Use regex with word boundaries for English/Romanized keywords
      // For Devanagari, word boundaries behave differently, so we use simpler matching or specialized regex
      const isDevanagari = /[^\u0000-\u007F]/.test(kw.text);
      let regex: RegExp;
      
      if (isDevanagari) {
        // Simple search for Devanagari (substring is usually fine as it doesn't have suffix issues like English)
        if (text.includes(kw.text.toLowerCase())) {
          score += kw.weight;
          matchedKeywords.push(kw.text);
        }
      } else {
        // Regex with word boundaries for English/Romanized
        regex = new RegExp(`\\b${kw.text.toLowerCase()}\\b`, 'i');
        if (regex.test(text)) {
          score += kw.weight;
          matchedKeywords.push(kw.text);
        }
      }
    });

    // 2. Negative Keywords: -50 penalty with word boundary matching
    mandate.negativeKeywords.forEach((keyword) => {
      const isDevanagari = /[^\u0000-\u007F]/.test(keyword);
      if (isDevanagari) {
        if (text.includes(keyword.toLowerCase())) {
          score -= 50;
        }
      } else {
        const regex = new RegExp(`\\b${keyword.toLowerCase()}\\b`, 'i');
        if (regex.test(text)) {
          score -= 50;
        }
      }
    });

    // Normalize 0-100
    return {
      code: mandate.code,
      score: Math.max(0, Math.min(100, score)),
      matchedKeywords: Array.from(new Set(matchedKeywords)),
    };
  }
}
