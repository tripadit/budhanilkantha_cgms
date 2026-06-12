import { IsOptional, IsISO8601 } from 'class-validator';

export class MetricsFilterDto {
  @IsOptional()
  @IsISO8601()
  startDate?: string;

  @IsOptional()
  @IsISO8601()
  endDate?: string;
}

export class SpatialMetricDto {
  wardNumber: number;
  count: number;
}

export class RoutingKpiSummaryDto {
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

export class DepartmentMetricsDto {
  departmentCode: string;
  departmentName: string;
  complaintCount: number;
  avgConfidence: number;
  reviewRate: number;
}

export class ContextualRuleMetricsDto {
  ruleId: string;
  activationCount: number;
  percentage: number;
  reason: string;
}

export class BenchmarkKpiDto {
  latestAccuracy: number;
  totalRuns: number;
  trend: {
    runId: string;
    accuracy: number;
    createdAt: Date;
  }[];
}

export class RoutingDashboardMetricsDto {
  summary: RoutingKpiSummaryDto;
  byDepartment: DepartmentMetricsDto[];
  contextualRules: ContextualRuleMetricsDto[];
  benchmark: BenchmarkKpiDto;
}

export class FeedbackMetricsDto {
  totalFeedback: number;
  feedbackRate: number;
  departmentReassignments: number;
  officerReassignments: number;
}

export class CorrectionCategoryDto {
  category: string;
  count: number;
}

export class CorrectedDepartmentDto {
  departmentId: string;
  correctionCount: number;
}

export class DriftSignalMetricsDto {
  mostCorrectedDepartments: CorrectedDepartmentDto[];
  mostCorrectedContextualRules: { ruleId: string; correctionCount: number }[];
}
