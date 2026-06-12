"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DriftDetectionService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../common/services/prisma.service");
let DriftDetectionService = class DriftDetectionService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async generateDriftReport(startDate, endDate) {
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
    async getLearningSignals(startDate, endDate) {
        const dateWhere = this.buildDateWhere(startDate, endDate);
        const lowConfPatterns = await this.prisma.complaintRouting.groupBy({
            by: ['targetDepartmentId', 'complaintPattern'],
            where: { ...dateWhere, finalConfidence: { lt: 70 }, complaintPattern: { not: null } },
            _count: { id: true },
            _avg: { finalConfidence: true }
        });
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
    buildDateWhere(startDate, endDate) {
        const where = {};
        if (startDate || endDate) {
            where.createdAt = {};
            if (startDate)
                where.createdAt.gte = startDate;
            if (endDate)
                where.createdAt.lte = endDate;
        }
        return where;
    }
    async analyzeDepartmentCorrections(dateWhere) {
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
        const depts = await this.prisma.department.findMany({ select: { id: true, code: true } });
        const idToCode = new Map(depts.map(d => [d.id, d.code]));
        const transitions = new Map();
        feedback.forEach(fb => {
            const from = idToCode.get(fb.originalDepartmentId) || 'UNKNOWN';
            const to = idToCode.get(fb.finalDepartmentId) || 'UNKNOWN';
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
    async analyzeRuleCorrections(dateWhere) {
        const activations = await this.prisma.complaintRouting.groupBy({
            by: ['contextualRuleId'],
            where: { ...dateWhere, contextualRuleId: { not: null } },
            _count: { id: true }
        });
        const overrides = await this.prisma.routingFeedback.findMany({
            where: { ...dateWhere, feedbackType: 'DEPARTMENT_REASSIGNMENT' },
            include: { complaintRouting: { select: { contextualRuleId: true } } }
        });
        const overrideCounts = new Map();
        overrides.forEach(ov => {
            const ruleId = ov.complaintRouting?.contextualRuleId;
            if (ruleId) {
                overrideCounts.set(ruleId, (overrideCounts.get(ruleId) || 0) + 1);
            }
        });
        return activations.map(act => {
            const ruleId = act.contextualRuleId;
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
    async analyzeLowConfidence(dateWhere) {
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
        const depts = await this.prisma.department.findMany({ select: { id: true, code: true } });
        const idToCode = new Map(depts.map(d => [d.id, d.code]));
        return stats.map(s => {
            const total = s._count.id;
            const reviewCount = reviewMap.get(s.targetDepartmentId) || 0;
            return {
                department: idToCode.get(s.targetDepartmentId) || 'UNKNOWN',
                avgConfidence: Math.round(s._avg.finalConfidence || 0),
                reviewRate: total > 0 ? Math.round((reviewCount / total) * 100) : 0
            };
        }).filter(d => d.avgConfidence < 75 || d.reviewRate > 20).sort((a, b) => a.avgConfidence - b.avgConfidence);
    }
    generateRecommendations(correctedDepts, correctedRules, lowConfDepts) {
        const recommendations = [];
        correctedDepts.forEach(transition => {
            if (transition.count >= 3) {
                recommendations.push({
                    type: 'MANDATE_CLARIFICATION',
                    department: transition.from,
                    evidenceCount: transition.count,
                    recommendation: `High reassignment rate from ${transition.from} to ${transition.to}. Analyze recent complaints and update negative keywords in ${transition.from} or primary keywords in ${transition.to}.`
                });
            }
        });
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
        lowConfDepts.forEach(dept => {
            if (dept.avgConfidence < 70) {
                recommendations.push({
                    type: 'PROMPT_REVIEW',
                    department: dept.department,
                    confidence: dept.avgConfidence,
                    recommendation: `Average confidence for ${dept.department} is critically low (${dept.avgConfidence}%). Improve GPT system prompt examples and expand deterministic registry.`
                });
            }
            else if (dept.reviewRate > 25) {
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
};
exports.DriftDetectionService = DriftDetectionService;
exports.DriftDetectionService = DriftDetectionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DriftDetectionService);
//# sourceMappingURL=drift-detection.service.js.map