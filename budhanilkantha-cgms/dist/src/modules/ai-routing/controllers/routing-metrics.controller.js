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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoutingMetricsController = void 0;
const common_1 = require("@nestjs/common");
const routing_metrics_service_1 = require("../services/routing-metrics.service");
const drift_detection_service_1 = require("../services/drift-detection.service");
const routing_metrics_dto_1 = require("../dto/routing-metrics.dto");
const jwt_auth_guard_1 = require("../../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../../../common/guards/roles.guard");
const roles_decorator_1 = require("../../../common/decorators/roles.decorator");
const client_1 = require("@prisma/client");
const swagger_1 = require("@nestjs/swagger");
let RoutingMetricsController = class RoutingMetricsController {
    routingMetricsService;
    driftDetectionService;
    constructor(routingMetricsService, driftDetectionService) {
        this.routingMetricsService = routingMetricsService;
        this.driftDetectionService = driftDetectionService;
    }
    async getSummary(filters) {
        return this.routingMetricsService.getKpiSummary(filters);
    }
    async getDepartments(filters) {
        return this.routingMetricsService.getDepartmentMetrics(filters);
    }
    async getContextualRules(filters) {
        return this.routingMetricsService.getContextualRuleMetrics(filters);
    }
    async getBenchmarkHistory() {
        return this.routingMetricsService.getBenchmarkKpis();
    }
    async getSpatialMetrics(filters) {
        return this.routingMetricsService.getSpatialMetrics(filters);
    }
    async getFeedbackMetrics(filters) {
        return this.routingMetricsService.getFeedbackMetrics(filters);
    }
    async getCorrectionCategories(filters) {
        return this.routingMetricsService.getCorrectionCategories(filters);
    }
    async getDriftSignals(filters) {
        return this.routingMetricsService.getDriftSignals(filters);
    }
    async getDriftReport(filters) {
        const startDate = filters.startDate ? new Date(filters.startDate) : undefined;
        const endDate = filters.endDate ? new Date(filters.endDate) : undefined;
        return this.driftDetectionService.generateDriftReport(startDate, endDate);
    }
    async getRecommendations(filters) {
        const startDate = filters.startDate ? new Date(filters.startDate) : undefined;
        const endDate = filters.endDate ? new Date(filters.endDate) : undefined;
        const report = await this.driftDetectionService.generateDriftReport(startDate, endDate);
        return report.recommendations;
    }
    async getLearningSignals(filters) {
        const startDate = filters.startDate ? new Date(filters.startDate) : undefined;
        const endDate = filters.endDate ? new Date(filters.endDate) : undefined;
        return this.driftDetectionService.getLearningSignals(startDate, endDate);
    }
};
exports.RoutingMetricsController = RoutingMetricsController;
__decorate([
    (0, common_1.Get)('summary'),
    (0, swagger_1.ApiOperation)({ summary: 'Get overall routing KPI summary' }),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ transform: true })),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [routing_metrics_dto_1.MetricsFilterDto]),
    __metadata("design:returntype", Promise)
], RoutingMetricsController.prototype, "getSummary", null);
__decorate([
    (0, common_1.Get)('departments'),
    (0, swagger_1.ApiOperation)({ summary: 'Get routing metrics by department' }),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ transform: true })),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [routing_metrics_dto_1.MetricsFilterDto]),
    __metadata("design:returntype", Promise)
], RoutingMetricsController.prototype, "getDepartments", null);
__decorate([
    (0, common_1.Get)('contextual-rules'),
    (0, swagger_1.ApiOperation)({ summary: 'Get contextual rule activation metrics' }),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ transform: true })),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [routing_metrics_dto_1.MetricsFilterDto]),
    __metadata("design:returntype", Promise)
], RoutingMetricsController.prototype, "getContextualRules", null);
__decorate([
    (0, common_1.Get)('benchmark-history'),
    (0, swagger_1.ApiOperation)({ summary: 'Get benchmark history and trends' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], RoutingMetricsController.prototype, "getBenchmarkHistory", null);
__decorate([
    (0, common_1.Get)('spatial'),
    (0, swagger_1.ApiOperation)({ summary: 'Get spatial metrics grouped by ward' }),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ transform: true })),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [routing_metrics_dto_1.MetricsFilterDto]),
    __metadata("design:returntype", Promise)
], RoutingMetricsController.prototype, "getSpatialMetrics", null);
__decorate([
    (0, common_1.Get)('feedback'),
    (0, swagger_1.ApiOperation)({ summary: 'Get routing feedback and reroute rates' }),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ transform: true })),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [routing_metrics_dto_1.MetricsFilterDto]),
    __metadata("design:returntype", Promise)
], RoutingMetricsController.prototype, "getFeedbackMetrics", null);
__decorate([
    (0, common_1.Get)('corrections'),
    (0, swagger_1.ApiOperation)({ summary: 'Get manual correction categories' }),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ transform: true })),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [routing_metrics_dto_1.MetricsFilterDto]),
    __metadata("design:returntype", Promise)
], RoutingMetricsController.prototype, "getCorrectionCategories", null);
__decorate([
    (0, common_1.Get)('drift-signals'),
    (0, swagger_1.ApiOperation)({ summary: 'Get AI drift detection signals' }),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ transform: true })),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [routing_metrics_dto_1.MetricsFilterDto]),
    __metadata("design:returntype", Promise)
], RoutingMetricsController.prototype, "getDriftSignals", null);
__decorate([
    (0, common_1.Get)('drift-report'),
    (0, swagger_1.ApiOperation)({ summary: 'Generate automated drift report' }),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ transform: true })),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [routing_metrics_dto_1.MetricsFilterDto]),
    __metadata("design:returntype", Promise)
], RoutingMetricsController.prototype, "getDriftReport", null);
__decorate([
    (0, common_1.Get)('recommendations'),
    (0, swagger_1.ApiOperation)({ summary: 'Get structured AI improvement recommendations' }),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ transform: true })),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [routing_metrics_dto_1.MetricsFilterDto]),
    __metadata("design:returntype", Promise)
], RoutingMetricsController.prototype, "getRecommendations", null);
__decorate([
    (0, common_1.Get)('learning-signals'),
    (0, swagger_1.ApiOperation)({ summary: 'Get low confidence and high human review patterns' }),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ transform: true })),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [routing_metrics_dto_1.MetricsFilterDto]),
    __metadata("design:returntype", Promise)
], RoutingMetricsController.prototype, "getLearningSignals", null);
exports.RoutingMetricsController = RoutingMetricsController = __decorate([
    (0, swagger_1.ApiTags)('Routing Metrics'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN),
    (0, common_1.Controller)('admin/metrics/routing'),
    __metadata("design:paramtypes", [routing_metrics_service_1.RoutingMetricsService,
        drift_detection_service_1.DriftDetectionService])
], RoutingMetricsController);
//# sourceMappingURL=routing-metrics.controller.js.map