export declare class MetricsFilterDto {
    startDate?: string;
    endDate?: string;
}
export declare class SpatialMetricDto {
    wardNumber: number;
    count: number;
}
export declare class RoutingKpiSummaryDto {
    totalRouted: number;
    avgConfidence: number;
    avgLatencyMs: number;
    humanReviewRate: number;
    rerouteRate: number;
    agreementRate: number;
    ruleSupremacyRate: number;
    gptSupremacyRate: number;
    deadlockRate: number;
    confidenceConflictRate: number;
}
export declare class DepartmentMetricsDto {
    departmentCode: string;
    departmentName: string;
    complaintCount: number;
    avgConfidence: number;
    reviewRate: number;
}
export declare class ContextualRuleMetricsDto {
    ruleId: string;
    activationCount: number;
    percentage: number;
    reason: string;
}
export declare class BenchmarkKpiDto {
    latestAccuracy: number;
    totalRuns: number;
    trend: {
        runId: string;
        accuracy: number;
        createdAt: Date;
    }[];
}
export declare class RoutingDashboardMetricsDto {
    summary: RoutingKpiSummaryDto;
    byDepartment: DepartmentMetricsDto[];
    contextualRules: ContextualRuleMetricsDto[];
    benchmark: BenchmarkKpiDto;
}
export declare class FeedbackMetricsDto {
    totalFeedback: number;
    feedbackRate: number;
    departmentReassignments: number;
    officerReassignments: number;
}
export declare class CorrectionCategoryDto {
    category: string;
    count: number;
}
export declare class CorrectedDepartmentDto {
    departmentId: string;
    correctionCount: number;
}
export declare class DriftSignalMetricsDto {
    mostCorrectedDepartments: CorrectedDepartmentDto[];
    mostCorrectedContextualRules: {
        ruleId: string;
        correctionCount: number;
    }[];
}
