import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../common/services/prisma.service';

export interface DriftRecommendation {
  type: 'KEYWORD_ADDITION' | 'RULE_REVIEW' | 'PROMPT_REVIEW' | 'MANDATE_CLARIFICATION';
  department?: string;
  contextualRuleId?: string;
  evidenceCount?: number;
  overrideRate?: number;
  confidence?: number;
  recommendation: string;
}

export interface DriftReport {
  mostCorrectedDepartments: { from: string; to: string; count: number }[];
  mostCorrectedRules: { ruleId: string; activationCount: number; overrideCount: number; overrideRate: number }[];
  lowConfidenceDepartments: { department: string; avgConfidence: number; reviewRate: number }[];
  recommendations: DriftRecommendation[];
}

@Injectable()
export class DriftDetectionService {
  constructor(private prisma: PrismaService) {}

  async generateDriftReport(startDate?: Date, endDate?: Date): Promise<DriftReport> {
    const dateWhere = this.buildDateWhere(startDate, endDate);

    const [correctedDepts, correctedRules, lowConfDepts] = await Promise.all([
      this.analyzeDepartmentCorrections(dateWhere),
      this.analyzeRuleCorrections(dateWhere),
      this.analyzeLowConfidence(dateWhere),
    ]);

    const recommendations = this.generateRecommendations(correctedDepts, correctedRules, lowConfDepts);

    return {
      mostCorrectedDepartments: correctedDepts,
      mostCorrectedRules: correctedRules,
      lowConfidenceDepartments: lowConfDepts,
      recommendations,
    };
  }

  async getLearningSignals(startDate?: Date, endDate?: Date) {
    const dateWhere = this.buildDateWhere(startDate, endDate);
    
    // Aggregate low confidence patterns
    const lowConfPatterns = await this.prisma.complaintRouting.groupBy({
      by: ['targetDepartmentId', 'complaintPattern'],
      where: { ...dateWhere, finalConfidence: { lt: 70 }, complaintPattern: { not: null } },
      _count: { id: true },
      _avg: { finalConfidence: true }
    });

    // Aggregate high human review reasons
    const highReviewPatterns = await this.prisma.complaintRouting.groupBy({
      by: ['targetDepartmentId', 'consensusReason'],
      where: { ...dateWhere, requiresHumanReview: true },
      _count: { id: true }
    });

    return {
      lowConfidencePatterns: lowConfPatterns.map(p => ({
        departmentId: p.targetDepartmentId,
        pattern: p.complaintPattern,
        count: p._count.id,
        avgConfidence: Math.round(p._avg.finalConfidence || 0)
      })),
      highReviewPatterns: highReviewPatterns.map(p => ({
        departmentId: p.targetDepartmentId,
        consensusReason: p.consensusReason,
        count: p._count.id
      }))
    };
  }

  private buildDateWhere(startDate?: Date, endDate?: Date) {
    const where: any = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }
    return where;
  }

  private async analyzeDepartmentCorrections(dateWhere: any) {
    const feedback = await this.prisma.routingFeedback.findMany({
      where: { ...dateWhere, feedbackType: 'DEPARTMENT_REASSIGNMENT', originalDepartmentId: { not: null }, finalDepartmentId: { not: null } },
      include: {
        complaintRouting: {
          include: {
            targetDepartment: { select: { code: true } }
          }
        }
      }
    });

    // We need to map IDs to Codes. Since feedback holds IDs, we fetch the departments.
    const depts = await this.prisma.department.findMany({ select: { id: true, code: true } });
    const idToCode = new Map(depts.map(d => [d.id, d.code]));

    const transitions = new Map<string, number>();

    feedback.forEach(fb => {
      const from = idToCode.get(fb.originalDepartmentId!) || 'UNKNOWN';
      const to = idToCode.get(fb.finalDepartmentId!) || 'UNKNOWN';
      const key = `${from}->${to}`;
      transitions.set(key, (transitions.get(key) || 0) + 1);
    });

    return Array.from(transitions.entries())
      .map(([key, count]) => {
        const [from, to] = key.split('->');
        return { from, to, count };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }

  private async analyzeRuleCorrections(dateWhere: any) {
    // 1. Get all rule activations
    const activations = await this.prisma.complaintRouting.groupBy({
      by: ['contextualRuleId'],
      where: { ...dateWhere, contextualRuleId: { not: null } },
      _count: { id: true }
    });

    // 2. Get overrides where the rule fired but the department was changed
    const overrides = await this.prisma.routingFeedback.findMany({
      where: { ...dateWhere, feedbackType: 'DEPARTMENT_REASSIGNMENT' },
      include: { complaintRouting: { select: { contextualRuleId: true } } }
    });

    const overrideCounts = new Map<string, number>();
    overrides.forEach(ov => {
      const ruleId = ov.complaintRouting?.contextualRuleId;
      if (ruleId) {
        overrideCounts.set(ruleId, (overrideCounts.get(ruleId) || 0) + 1);
      }
    });

    return activations.map(act => {
      const ruleId = act.contextualRuleId!;
      const activationCount = act._count.id;
      const overrideCount = overrideCounts.get(ruleId) || 0;
      const overrideRate = activationCount > 0 ? (overrideCount / activationCount) * 100 : 0;

      return {
        ruleId,
        activationCount,
        overrideCount,
        overrideRate: Math.round(overrideRate)
      };
    }).filter(r => r.overrideCount > 0).sort((a, b) => b.overrideRate - a.overrideRate);
  }

  private async analyzeLowConfidence(dateWhere: any) {
    const stats = await this.prisma.complaintRouting.groupBy({
      by: ['targetDepartmentId'],
      where: { ...dateWhere, targetDepartmentId: { not: null } },
      _avg: { finalConfidence: true },
      _count: { id: true }
    });

    const reviews = await this.prisma.complaintRouting.groupBy({
      by: ['targetDepartmentId'],
      where: { ...dateWhere, requiresHumanReview: true, targetDepartmentId: { not: null } },
      _count: { id: true }
    });

    const reviewMap = new Map(reviews.map(r => [r.targetDepartmentId, r._count.id]));

    // Map IDs to Codes
    const depts = await this.prisma.department.findMany({ select: { id: true, code: true } });
    const idToCode = new Map(depts.map(d => [d.id, d.code]));

    return stats.map(s => {
      const total = s._count.id;
      const reviewCount = reviewMap.get(s.targetDepartmentId) || 0;
      return {
        department: idToCode.get(s.targetDepartmentId!) || 'UNKNOWN',
        avgConfidence: Math.round(s._avg.finalConfidence || 0),
        reviewRate: total > 0 ? Math.round((reviewCount / total) * 100) : 0
      };
    }).filter(d => d.avgConfidence < 75 || d.reviewRate > 20).sort((a, b) => a.avgConfidence - b.avgConfidence);
  }

  private generateRecommendations(
    correctedDepts: { from: string; to: string; count: number }[],
    correctedRules: { ruleId: string; activationCount: number; overrideCount: number; overrideRate: number }[],
    lowConfDepts: { department: string; avgConfidence: number; reviewRate: number }[]
  ): DriftRecommendation[] {
    const recommendations: DriftRecommendation[] = [];

    // 1. Department Drift Recommendations
    correctedDepts.forEach(transition => {
      if (transition.count >= 3) { // Threshold for recommendation
        recommendations.push({
          type: 'MANDATE_CLARIFICATION',
          department: transition.from,
          evidenceCount: transition.count,
          recommendation: `High reassignment rate from ${transition.from} to ${transition.to}. Analyze recent complaints and update negative keywords in ${transition.from} or primary keywords in ${transition.to}.`
        });
      }
    });

    // 2. Rule Performance Recommendations
    correctedRules.forEach(rule => {
      if (rule.overrideRate > 30 && rule.overrideCount >= 2) {
        recommendations.push({
          type: 'RULE_REVIEW',
          contextualRuleId: rule.ruleId,
          overrideRate: rule.overrideRate,
          evidenceCount: rule.overrideCount,
          recommendation: `Contextual rule '${rule.ruleId}' is overridden ${rule.overrideRate}% of the time. Review predicate logic or adjust boost score.`
        });
      }
    });

    // 3. Prompt Confidence Recommendations
    lowConfDepts.forEach(dept => {
      if (dept.avgConfidence < 70) {
        recommendations.push({
          type: 'PROMPT_REVIEW',
          department: dept.department,
          confidence: dept.avgConfidence,
          recommendation: `Average confidence for ${dept.department} is critically low (${dept.avgConfidence}%). Improve GPT system prompt examples and expand deterministic registry.`
        });
      } else if (dept.reviewRate > 25) {
        recommendations.push({
          type: 'KEYWORD_ADDITION',
          department: dept.department,
          overrideRate: dept.reviewRate,
          recommendation: `${dept.department} triggers human review ${dept.reviewRate}% of the time. Review 'complaintPattern' logs to identify missing keywords.`
        });
      }
    });

    return recommendations;
  }
}
