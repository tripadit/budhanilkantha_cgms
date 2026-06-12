import { Controller, Get, Query, UseGuards, ValidationPipe, UsePipes } from '@nestjs/common';
import { RoutingMetricsService } from '../services/routing-metrics.service';
import { DriftDetectionService } from '../services/drift-detection.service';
import { MetricsFilterDto } from '../dto/routing-metrics.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Routing Metrics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
@Controller('admin/metrics/routing')
export class RoutingMetricsController {
  constructor(
    private readonly routingMetricsService: RoutingMetricsService,
    private readonly driftDetectionService: DriftDetectionService
  ) {}

  @Get('summary')
  @ApiOperation({ summary: 'Get overall routing KPI summary' })
  @UsePipes(new ValidationPipe({ transform: true }))
  async getSummary(@Query() filters: MetricsFilterDto) {
    return this.routingMetricsService.getKpiSummary(filters);
  }

  @Get('departments')
  @ApiOperation({ summary: 'Get routing metrics by department' })
  @UsePipes(new ValidationPipe({ transform: true }))
  async getDepartments(@Query() filters: MetricsFilterDto) {
    return this.routingMetricsService.getDepartmentMetrics(filters);
  }

  @Get('contextual-rules')
  @ApiOperation({ summary: 'Get contextual rule activation metrics' })
  @UsePipes(new ValidationPipe({ transform: true }))
  async getContextualRules(@Query() filters: MetricsFilterDto) {
    return this.routingMetricsService.getContextualRuleMetrics(filters);
  }

  @Get('benchmark-history')
  @ApiOperation({ summary: 'Get benchmark history and trends' })
  async getBenchmarkHistory() {
    // Benchmark history does not typically require date filters for the overview
    return this.routingMetricsService.getBenchmarkKpis();
  }

  @Get('spatial')
  @ApiOperation({ summary: 'Get spatial metrics grouped by ward' })
  @UsePipes(new ValidationPipe({ transform: true }))
  async getSpatialMetrics(@Query() filters: MetricsFilterDto) {
    return this.routingMetricsService.getSpatialMetrics(filters);
  }

  @Get('feedback')
  @ApiOperation({ summary: 'Get routing feedback and reroute rates' })
  @UsePipes(new ValidationPipe({ transform: true }))
  async getFeedbackMetrics(@Query() filters: MetricsFilterDto) {
    return this.routingMetricsService.getFeedbackMetrics(filters);
  }

  @Get('corrections')
  @ApiOperation({ summary: 'Get manual correction categories' })
  @UsePipes(new ValidationPipe({ transform: true }))
  async getCorrectionCategories(@Query() filters: MetricsFilterDto) {
    return this.routingMetricsService.getCorrectionCategories(filters);
  }

  @Get('drift-signals')
  @ApiOperation({ summary: 'Get AI drift detection signals' })
  @UsePipes(new ValidationPipe({ transform: true }))
  async getDriftSignals(@Query() filters: MetricsFilterDto) {
    return this.routingMetricsService.getDriftSignals(filters);
  }

  @Get('drift-report')
  @ApiOperation({ summary: 'Generate automated drift report' })
  @UsePipes(new ValidationPipe({ transform: true }))
  async getDriftReport(@Query() filters: MetricsFilterDto) {
    // Parse filters to Date objects if needed, or modify DriftDetectionService to accept MetricsFilterDto
    const startDate = filters.startDate ? new Date(filters.startDate) : undefined;
    const endDate = filters.endDate ? new Date(filters.endDate) : undefined;
    return this.driftDetectionService.generateDriftReport(startDate, endDate);
  }

  @Get('recommendations')
  @ApiOperation({ summary: 'Get structured AI improvement recommendations' })
  @UsePipes(new ValidationPipe({ transform: true }))
  async getRecommendations(@Query() filters: MetricsFilterDto) {
    const startDate = filters.startDate ? new Date(filters.startDate) : undefined;
    const endDate = filters.endDate ? new Date(filters.endDate) : undefined;
    const report = await this.driftDetectionService.generateDriftReport(startDate, endDate);
    return report.recommendations;
  }

  @Get('learning-signals')
  @ApiOperation({ summary: 'Get low confidence and high human review patterns' })
  @UsePipes(new ValidationPipe({ transform: true }))
  async getLearningSignals(@Query() filters: MetricsFilterDto) {
    const startDate = filters.startDate ? new Date(filters.startDate) : undefined;
    const endDate = filters.endDate ? new Date(filters.endDate) : undefined;
    return this.driftDetectionService.getLearningSignals(startDate, endDate);
  }
}
