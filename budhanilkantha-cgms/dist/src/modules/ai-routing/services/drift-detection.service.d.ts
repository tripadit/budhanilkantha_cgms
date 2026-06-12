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
    mostCorrectedDepartments: {
        from: string;
        to: string;
        count: number;
    }[];
    mostCorrectedRules: {
        ruleId: string;
        activationCount: number;
        overrideCount: number;
        overrideRate: number;
    }[];
    lowConfidenceDepartments: {
        department: string;
        avgConfidence: number;
        reviewRate: number;
    }[];
    recommendations: DriftRecommendation[];
}
export declare class DriftDetectionService {
    private prisma;
    constructor(prisma: PrismaService);
    generateDriftReport(startDate?: Date, endDate?: Date): Promise<DriftReport>;
    getLearningSignals(startDate?: Date, endDate?: Date): Promise<{
        lowConfidencePatterns: {
            departmentId: string | null;
            pattern: string | null;
            count: number;
            avgConfidence: number;
        }[];
        highReviewPatterns: {
            departmentId: string | null;
            consensusReason: string | null;
            count: number;
        }[];
    }>;
    private buildDateWhere;
    private analyzeDepartmentCorrections;
    private analyzeRuleCorrections;
    private analyzeLowConfidence;
    private generateRecommendations;
}
