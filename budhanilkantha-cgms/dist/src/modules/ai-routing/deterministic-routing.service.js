"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeterministicRoutingService = void 0;
const common_1 = require("@nestjs/common");
const mandate_registry_1 = require("./constants/mandate-registry");
const contextual_rules_1 = require("./constants/contextual-rules");
let DeterministicRoutingService = class DeterministicRoutingService {
    calculateScores(text) {
        const normalizedText = text.toLowerCase();
        const results = mandate_registry_1.MANDATE_REGISTRY.map((mandate) => {
            return this.scoreDepartment(normalizedText, mandate);
        });
        results.sort((a, b) => b.score - a.score);
        let primary = results[0];
        let secondary = results[1] || null;
        const contextualResult = this.applyContextualRules(normalizedText);
        if (contextualResult) {
            primary = {
                code: contextualResult.boost.department,
                score: contextualResult.boost.score,
                matchedKeywords: primary.matchedKeywords,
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
    applyContextualRules(text) {
        for (const rule of contextual_rules_1.CONTEXTUAL_RULES) {
            const matchesAll = rule.matchAll.every((term) => {
                const isDevanagari = /[^\u0000-\u007F]/.test(term);
                if (isDevanagari)
                    return text.includes(term.toLowerCase());
                const regex = new RegExp(`\\b${term.toLowerCase()}\\b`, 'i');
                return regex.test(text);
            });
            if (!matchesAll)
                continue;
            if (rule.matchAny && rule.matchAny.length > 0) {
                const matchesAny = rule.matchAny.some((term) => {
                    const isDevanagari = /[^\u0000-\u007F]/.test(term);
                    if (isDevanagari)
                        return text.includes(term.toLowerCase());
                    const regex = new RegExp(`\\b${term.toLowerCase()}\\b`, 'i');
                    return regex.test(text);
                });
                if (!matchesAny)
                    continue;
            }
            if (rule.exclude && rule.exclude.length > 0) {
                const hasExcluded = rule.exclude.some((term) => {
                    const isDevanagari = /[^\u0000-\u007F]/.test(term);
                    if (isDevanagari)
                        return text.includes(term.toLowerCase());
                    const regex = new RegExp(`\\b${term.toLowerCase()}\\b`, 'i');
                    return regex.test(text);
                });
                if (hasExcluded)
                    continue;
            }
            return rule;
        }
        return null;
    }
    scoreDepartment(text, mandate) {
        let score = 0;
        const matchedKeywords = [];
        mandate.keywords.forEach((kw) => {
            const isDevanagari = /[^\u0000-\u007F]/.test(kw.text);
            let regex;
            if (isDevanagari) {
                if (text.includes(kw.text.toLowerCase())) {
                    score += kw.weight;
                    matchedKeywords.push(kw.text);
                }
            }
            else {
                regex = new RegExp(`\\b${kw.text.toLowerCase()}\\b`, 'i');
                if (regex.test(text)) {
                    score += kw.weight;
                    matchedKeywords.push(kw.text);
                }
            }
        });
        mandate.negativeKeywords.forEach((keyword) => {
            const isDevanagari = /[^\u0000-\u007F]/.test(keyword);
            if (isDevanagari) {
                if (text.includes(keyword.toLowerCase())) {
                    score -= 50;
                }
            }
            else {
                const regex = new RegExp(`\\b${keyword.toLowerCase()}\\b`, 'i');
                if (regex.test(text)) {
                    score -= 50;
                }
            }
        });
        return {
            code: mandate.code,
            score: Math.max(0, Math.min(100, score)),
            matchedKeywords: Array.from(new Set(matchedKeywords)),
        };
    }
};
exports.DeterministicRoutingService = DeterministicRoutingService;
exports.DeterministicRoutingService = DeterministicRoutingService = __decorate([
    (0, common_1.Injectable)()
], DeterministicRoutingService);
//# sourceMappingURL=deterministic-routing.service.js.map