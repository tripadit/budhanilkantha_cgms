import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../common/services/prisma.service';
import { 
  RoutingKpiSummaryDto, 
  DepartmentMetricsDto, 
  ContextualRuleMetricsDto, 
  BenchmarkKpiDto, 
  RoutingDashboardMetricsDto,
  MetricsFilterDto,
  SpatialMetricDto,
  FeedbackMetricsDto,
  CorrectionCategoryDto,
  DriftSignalMetricsDto
} from '../dto/routing-metrics.dto';

@Injectable()
export class RoutingMetricsService {
  constructor(private prisma: PrismaService) {}

  async getDashboardMetrics(filters: MetricsFilterDto): Promise<RoutingDashboardMetricsDto> {
    const [summary, byDepartment, contextualRules, benchmark] = await Promise.all([
      this.getKpiSummary(filters),
      this.getDepartmentMetrics(filters),
      this.getContextualRuleMetrics(filters),
      this.getBenchmarkKpis(),
    ]);

    return {
      summary,
      byDepartment,
      contextualRules,
      benchmark,
    };
  }

  private getDateFilter(filters: MetricsFilterDto) {
    const where: any = {};
    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.createdAt.lte = new Date(filters.endDate);
      }
      
      if (filters.startDate && filters.endDate && where.createdAt.gte > where.createdAt.lte) {
        throw new BadRequestException('startDate must be before or equal to endDate');
      }
    }
    return where;
  }

  async getKpiSummary(filters: MetricsFilterDto): Promise<RoutingKpiSummaryDto> {
    const dateWhere = this.getDateFilter(filters);
    const total = await this.prisma.complaintRouting.count({ where: dateWhere });
    
    if (total === 0) {
      return {
        totalRouted: 0,
        avgConfidence: 0,
        avgLatencyMs: 0,
        humanReviewRate: 0,
        rerouteRate: 0,
        agreementRate: 0,
        ruleSupremacyRate: 0,
        gptSupremacyRate: 0,
        deadlockRate: 0,
        confidenceConflictRate: 0,
      };
    }

    const aggregations = await this.prisma.complaintRouting.aggregate({
      where: dateWhere,
      _avg: {
        finalConfidence: true,
        processingTimeMs: true,
      },
    });

    const counts = await this.prisma.complaintRouting.groupBy({
      where: dateWhere,
      by: ['consensusReason', 'requiresHumanReview'],
      _count: { id: true },
    });

    const reroutedCount = await this.prisma.complaintRouting.count({
      where: {
        ...dateWhere,
        feedback: { some: {} }
      }
    });

    const getCount = (reason: string) => 
      counts.filter(c => c.consensusReason === reason).reduce((acc, curr) => acc + curr._count.id, 0);

    const humanReviewCount = counts.filter(c => c.requiresHumanReview).reduce((acc, curr) => acc + curr._count.id, 0);

    return {
      totalRouted: total,
      avgConfidence: Math.round(aggregations._avg.finalConfidence || 0),
      avgLatencyMs: Math.round(aggregations._avg.processingTimeMs || 0),
      humanReviewRate: (humanReviewCount / total) * 100,
      rerouteRate: (reroutedCount / total) * 100,
      agreementRate: (getCount('AGREEMENT') / total) * 100,
      ruleSupremacyRate: (getCount('RULE_SUPREMACY') / total) * 100,
      gptSupremacyRate: (getCount('GPT_SUPREMACY') / total) * 100,
      deadlockRate: (getCount('DEADLOCK') / total) * 100,
      confidenceConflictRate: (getCount('CONFIDENCE_CONFLICT') / total) * 100,
    };
  }

  async getDepartmentMetrics(filters: MetricsFilterDto): Promise<DepartmentMetricsDto[]> {
    const dateWhere = this.getDateFilter(filters);
    const departments = await this.prisma.department.findMany();
    const metrics: DepartmentMetricsDto[] = [];

    for (const dept of departments) {
      const stats = await this.prisma.complaintRouting.aggregate({
        where: { ...dateWhere, targetDepartmentId: dept.id },
        _avg: { finalConfidence: true },
        _count: { id: true },
      });

      const reviewCount = await this.prisma.complaintRouting.count({
        where: { ...dateWhere, targetDepartmentId: dept.id, requiresHumanReview: true },
      });

      metrics.push({
        departmentCode: dept.code,
        departmentName: dept.name,
        complaintCount: stats._count.id,
        avgConfidence: Math.round(stats._avg.finalConfidence || 0),
        reviewRate: stats._count.id > 0 ? (reviewCount / stats._count.id) * 100 : 0,
      });
    }

    return metrics;
  }

  async getContextualRuleMetrics(filters: MetricsFilterDto): Promise<ContextualRuleMetricsDto[]> {
    const dateWhere = this.getDateFilter(filters);
    const total = await this.prisma.complaintRouting.count({ where: dateWhere });
    if (total === 0) return [];

    const groups = await this.prisma.complaintRouting.groupBy({
      by: ['contextualRuleId'],
      where: { ...dateWhere, contextualRuleId: { not: null } },
      _count: { id: true },
    });

    return groups.map(g => ({
      ruleId: g.contextualRuleId!,
      activationCount: g._count.id,
      percentage: (g._count.id / total) * 100,
      reason: 'Rule based override',
    }));
  }

  async getBenchmarkKpis(): Promise<BenchmarkKpiDto> {
    const latest = await this.prisma.benchmarkRun.findFirst({
      orderBy: { createdAt: 'desc' },
    });

    const totalRuns = await this.prisma.benchmarkRun.count();

    const history = await this.prisma.benchmarkRun.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        accuracy: true,
        createdAt: true,
      },
    });

    return {
      latestAccuracy: latest?.accuracy || 0,
      totalRuns,
      trend: history.map(h => ({
        runId: h.id,
        accuracy: h.accuracy,
        createdAt: h.createdAt,
      })).reverse(),
    };
  }

  async getSpatialMetrics(filters: MetricsFilterDto): Promise<SpatialMetricDto[]> {
    const dateWhere = this.getDateFilter(filters);
    
    // We group complaints by wardNumber
    const groups = await this.prisma.complaint.groupBy({
      by: ['wardNumber'],
      where: dateWhere,
      _count: { id: true },
    });

    return groups.map(g => ({
      wardNumber: g.wardNumber || 0,
      count: g._count.id,
    })).sort((a, b) => a.wardNumber - b.wardNumber);
  }

  async getFeedbackMetrics(filters: MetricsFilterDto): Promise<FeedbackMetricsDto> {
    const dateWhere = this.getDateFilter(filters);
    const totalRouted = await this.prisma.complaintRouting.count({ where: dateWhere });
    const totalFeedback = await this.prisma.routingFeedback.count({ where: dateWhere });
    
    const departmentReassignments = await this.prisma.routingFeedback.count({
      where: { ...dateWhere, feedbackType: 'DEPARTMENT_REASSIGNMENT' }
    });
    
    const officerReassignments = await this.prisma.routingFeedback.count({
      where: { ...dateWhere, feedbackType: 'OFFICER_REASSIGNMENT' }
    });

    return {
      totalFeedback,
      feedbackRate: totalRouted > 0 ? (totalFeedback / totalRouted) * 100 : 0,
      departmentReassignments,
      officerReassignments
    };
  }

  async getCorrectionCategories(filters: MetricsFilterDto): Promise<CorrectionCategoryDto[]> {
    const dateWhere = this.getDateFilter(filters);
    
    const categories = await this.prisma.routingFeedback.groupBy({
      by: ['feedbackCategory'],
      where: dateWhere,
      _count: { id: true },
    });

    return categories
      .filter(c => c.feedbackCategory)
      .map(c => ({
        category: c.feedbackCategory as string,
        count: c._count.id
      }))
      .sort((a, b) => b.count - a.count);
  }

  async getDriftSignals(filters: MetricsFilterDto): Promise<DriftSignalMetricsDto> {
    const dateWhere = this.getDateFilter(filters);

    const deptCorrections = await this.prisma.routingFeedback.groupBy({
      by: ['originalDepartmentId'],
      where: { ...dateWhere, feedbackType: 'DEPARTMENT_REASSIGNMENT', originalDepartmentId: { not: null } },
      _count: { id: true }
    });

    const mostCorrectedDepartments = deptCorrections.map(d => ({
      departmentId: d.originalDepartmentId as string,
      correctionCount: d._count.id
    })).sort((a, b) => b.correctionCount - a.correctionCount);

    const feedbackRecords = await this.prisma.routingFeedback.findMany({
      where: { ...dateWhere, feedbackType: 'DEPARTMENT_REASSIGNMENT' },
      include: { complaintRouting: true }
    });

    const contextualRuleCorrections = new Map<string, number>();

    feedbackRecords.forEach(fb => {
      const ruleId = fb.complaintRouting?.contextualRuleId;
      if (ruleId) {
        contextualRuleCorrections.set(ruleId, (contextualRuleCorrections.get(ruleId) || 0) + 1);
      }
    });

    const mostCorrectedContextualRules = Array.from(contextualRuleCorrections.entries()).map(([ruleId, count]) => ({
      ruleId,
      correctionCount: count
    })).sort((a, b) => b.correctionCount - a.correctionCount);

    return {
      mostCorrectedDepartments,
      mostCorrectedContextualRules
    };
  }
}
