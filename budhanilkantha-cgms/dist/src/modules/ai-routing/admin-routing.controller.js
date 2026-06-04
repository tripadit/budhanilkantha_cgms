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
exports.AdminRoutingController = void 0;
const common_1 = require("@nestjs/common");
const admin_routing_service_1 = require("./admin-routing.service");
const admin_routing_dto_1 = require("./dto/admin-routing.dto");
const roles_guard_1 = require("../../common/guards/roles.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const client_1 = require("@prisma/client");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let AdminRoutingController = class AdminRoutingController {
    adminRoutingService;
    constructor(adminRoutingService) {
        this.adminRoutingService = adminRoutingService;
    }
    async getQueue(query) {
        return this.adminRoutingService.getRoutingQueue(query);
    }
    async getHistory(complaintId) {
        return this.adminRoutingService.getRoutingHistory(complaintId);
    }
    async getInsights(complaintId) {
        return this.adminRoutingService.getAiInsights(complaintId);
    }
    async approve(complaintId, req, dto) {
        return this.adminRoutingService.approveRouting(complaintId, req.user.id, dto);
    }
    async reassign(complaintId, req, dto) {
        return this.adminRoutingService.reassignRouting(complaintId, req.user.id, dto);
    }
    async getAnalytics() {
        return this.adminRoutingService.getAnalyticsFoundation();
    }
};
exports.AdminRoutingController = AdminRoutingController;
__decorate([
    (0, common_1.Get)('queue'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [admin_routing_dto_1.RoutingQueueQueryDto]),
    __metadata("design:returntype", Promise)
], AdminRoutingController.prototype, "getQueue", null);
__decorate([
    (0, common_1.Get)(':complaintId/history'),
    __param(0, (0, common_1.Param)('complaintId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminRoutingController.prototype, "getHistory", null);
__decorate([
    (0, common_1.Get)(':complaintId/insights'),
    __param(0, (0, common_1.Param)('complaintId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdminRoutingController.prototype, "getInsights", null);
__decorate([
    (0, common_1.Post)(':complaintId/approve'),
    __param(0, (0, common_1.Param)('complaintId')),
    __param(1, (0, common_1.Request)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, admin_routing_dto_1.ApproveRoutingDto]),
    __metadata("design:returntype", Promise)
], AdminRoutingController.prototype, "approve", null);
__decorate([
    (0, common_1.Post)(':complaintId/reassign'),
    __param(0, (0, common_1.Param)('complaintId')),
    __param(1, (0, common_1.Request)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, admin_routing_dto_1.ReassignRoutingDto]),
    __metadata("design:returntype", Promise)
], AdminRoutingController.prototype, "reassign", null);
__decorate([
    (0, common_1.Get)('analytics'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AdminRoutingController.prototype, "getAnalytics", null);
exports.AdminRoutingController = AdminRoutingController = __decorate([
    (0, common_1.Controller)('admin/routing'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN),
    __metadata("design:paramtypes", [admin_routing_service_1.AdminRoutingService])
], AdminRoutingController);
//# sourceMappingURL=admin-routing.controller.js.map