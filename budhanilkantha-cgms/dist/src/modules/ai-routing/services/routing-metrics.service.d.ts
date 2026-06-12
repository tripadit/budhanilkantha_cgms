import { PrismaService } from '../../../common/services/prisma.service';
import { RoutingKpiSummaryDto, DepartmentMetricsDto, ContextualRuleMetricsDto, BenchmarkKpiDto, RoutingDashboardMetricsDto, MetricsFilterDto, SpatialMetricDto, FeedbackMetricsDto, CorrectionCategoryDto, DriftSignalMetricsDto } from '../dto/routing-metrics.dto';
export declare class RoutingMetricsService {
    private prisma;
    constructor(prisma: PrismaService);
    getDashboardMetrics(filters: MetricsFilterDto): Promise<RoutingDashboardMetricsDto>;
    private getDateFilter;
    getKpiSummary(filters: MetricsFilterDto): Promise<RoutingKpiSummaryDto>;
    getDepartmentMetrics(filters: MetricsFilterDto): Promise<DepartmentMetricsDto[]>;
    getContextualRuleMetrics(filters: MetricsFilterDto): Promise<ContextualRuleMetricsDto[]>;
    getBenchmarkKpis(): Promise<BenchmarkKpiDto>;
    getSpatialMetrics(filters: MetricsFilterDto): Promise<SpatialMetricDto[]>;
    getFeedbackMetrics(filters: MetricsFilterDto): Promise<FeedbackMetricsDto>;
    getCorrectionCategories(filters: MetricsFilterDto): Promise<CorrectionCategoryDto[]>;
    getDriftSignals(filters: MetricsFilterDto): Promise<DriftSignalMetricsDto>;
}
