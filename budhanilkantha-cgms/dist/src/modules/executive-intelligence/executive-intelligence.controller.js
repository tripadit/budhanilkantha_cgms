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
exports.ExecutiveIntelligenceController = void 0;
const common_1 = require("@nestjs/common");
const executive_intelligence_service_1 = require("./executive-intelligence.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const client_1 = require("@prisma/client");
let ExecutiveIntelligenceController = class ExecutiveIntelligenceController {
    executiveService;
    constructor(executiveService) {
        this.executiveService = executiveService;
    }
    async getDashboard() {
        return this.executiveService.getDashboardSummary();
    }
    async getHotspots() {
        return this.executiveService.getHotspots();
    }
    async getWardIntelligence() {
        return this.executiveService.getWardIntelligence();
    }
    async getDepartmentIntelligence() {
        return this.executiveService.getDepartmentIntelligence();
    }
    async getAlerts() {
        return this.executiveService.getAlerts();
    }
    async generateAlerts() {
        return this.executiveService.generateAlerts();
    }
    async getBriefing() {
        return this.executiveService.generateBriefing();
    }
};
exports.ExecutiveIntelligenceController = ExecutiveIntelligenceController;
__decorate([
    (0, common_1.Get)('dashboard'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ExecutiveIntelligenceController.prototype, "getDashboard", null);
__decorate([
    (0, common_1.Get)('hotspots'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ExecutiveIntelligenceController.prototype, "getHotspots", null);
__decorate([
    (0, common_1.Get)('wards'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ExecutiveIntelligenceController.prototype, "getWardIntelligence", null);
__decorate([
    (0, common_1.Get)('departments'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ExecutiveIntelligenceController.prototype, "getDepartmentIntelligence", null);
__decorate([
    (0, common_1.Get)('alerts'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ExecutiveIntelligenceController.prototype, "getAlerts", null);
__decorate([
    (0, common_1.Post)('alerts/generate'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ExecutiveIntelligenceController.prototype, "generateAlerts", null);
__decorate([
    (0, common_1.Get)('briefing'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ExecutiveIntelligenceController.prototype, "getBriefing", null);
exports.ExecutiveIntelligenceController = ExecutiveIntelligenceController = __decorate([
    (0, common_1.Controller)('executive'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN),
    __metadata("design:paramtypes", [executive_intelligence_service_1.ExecutiveIntelligenceService])
], ExecutiveIntelligenceController);
//# sourceMappingURL=executive-intelligence.controller.js.map