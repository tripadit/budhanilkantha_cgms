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
exports.DriftSignalMetricsDto = exports.CorrectedDepartmentDto = exports.CorrectionCategoryDto = exports.FeedbackMetricsDto = exports.RoutingDashboardMetricsDto = exports.BenchmarkKpiDto = exports.ContextualRuleMetricsDto = exports.DepartmentMetricsDto = exports.RoutingKpiSummaryDto = exports.SpatialMetricDto = exports.MetricsFilterDto = void 0;
const class_validator_1 = require("class-validator");
class MetricsFilterDto {
    startDate;
    endDate;
}
exports.MetricsFilterDto = MetricsFilterDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsISO8601)(),
    __metadata("design:type", String)
], MetricsFilterDto.prototype, "startDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsISO8601)(),
    __metadata("design:type", String)
], MetricsFilterDto.prototype, "endDate", void 0);
class SpatialMetricDto {
    wardNumber;
    count;
}
exports.SpatialMetricDto = SpatialMetricDto;
class RoutingKpiSummaryDto {
    totalRouted;
    avgConfidence;
    avgLatencyMs;
    humanReviewRate;
    rerouteRate;
    agreementRate;
    ruleSupremacyRate;
    gptSupremacyRate;
    deadlockRate;
    confidenceConflictRate;
}
exports.RoutingKpiSummaryDto = RoutingKpiSummaryDto;
class DepartmentMetricsDto {
    departmentCode;
    departmentName;
    complaintCount;
    avgConfidence;
    reviewRate;
}
exports.DepartmentMetricsDto = DepartmentMetricsDto;
class ContextualRuleMetricsDto {
    ruleId;
    activationCount;
    percentage;
    reason;
}
exports.ContextualRuleMetricsDto = ContextualRuleMetricsDto;
class BenchmarkKpiDto {
    latestAccuracy;
    totalRuns;
    trend;
}
exports.BenchmarkKpiDto = BenchmarkKpiDto;
class RoutingDashboardMetricsDto {
    summary;
    byDepartment;
    contextualRules;
    benchmark;
}
exports.RoutingDashboardMetricsDto = RoutingDashboardMetricsDto;
class FeedbackMetricsDto {
    totalFeedback;
    feedbackRate;
    departmentReassignments;
    officerReassignments;
}
exports.FeedbackMetricsDto = FeedbackMetricsDto;
class CorrectionCategoryDto {
    category;
    count;
}
exports.CorrectionCategoryDto = CorrectionCategoryDto;
class CorrectedDepartmentDto {
    departmentId;
    correctionCount;
}
exports.CorrectedDepartmentDto = CorrectedDepartmentDto;
class DriftSignalMetricsDto {
    mostCorrectedDepartments;
    mostCorrectedContextualRules;
}
exports.DriftSignalMetricsDto = DriftSignalMetricsDto;
//# sourceMappingURL=routing-metrics.dto.js.map