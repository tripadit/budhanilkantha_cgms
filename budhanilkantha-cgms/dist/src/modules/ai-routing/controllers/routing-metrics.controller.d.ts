import { RoutingMetricsService } from '../services/routing-metrics.service';
import { DriftDetectionService } from '../services/drift-detection.service';
import { MetricsFilterDto } from '../dto/routing-metrics.dto';
export declare class RoutingMetricsController {
    private readonly routingMetricsService;
    private readonly driftDetectionService;
    constructor(routingMetricsService: RoutingMetricsService, driftDetectionService: DriftDetectionService);
    getSummary(filters: MetricsFilterDto): Promise<import("../dto/routing-metrics.dto").RoutingKpiSummaryDto>;
    getDepartments(filters: MetricsFilterDto): Promise<import("../dto/routing-metrics.dto").DepartmentMetricsDto[]>;
    getContextualRules(filters: MetricsFilterDto): Promise<import("../dto/routing-metrics.dto").ContextualRuleMetricsDto[]>;
    getBenchmarkHistory(): Promise<import("../dto/routing-metrics.dto").BenchmarkKpiDto>;
    getSpatialMetrics(filters: MetricsFilterDto): Promise<import("../dto/routing-metrics.dto").SpatialMetricDto[]>;
    getFeedbackMetrics(filters: MetricsFilterDto): Promise<import("../dto/routing-metrics.dto").FeedbackMetricsDto>;
    getCorrectionCategories(filters: MetricsFilterDto): Promise<import("../dto/routing-metrics.dto").CorrectionCategoryDto[]>;
    getDriftSignals(filters: MetricsFilterDto): Promise<import("../dto/routing-metrics.dto").DriftSignalMetricsDto>;
    getDriftReport(filters: MetricsFilterDto): Promise<import("../services/drift-detection.service").DriftReport>;
    getRecommendations(filters: MetricsFilterDto): Promise<import("../services/drift-detection.service").DriftRecommendation[]>;
    getLearningSignals(filters: MetricsFilterDto): Promise<{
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
}
