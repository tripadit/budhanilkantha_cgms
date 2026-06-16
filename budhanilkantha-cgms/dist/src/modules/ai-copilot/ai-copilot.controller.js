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
exports.AiCopilotController = void 0;
const common_1 = require("@nestjs/common");
const ai_copilot_service_1 = require("./ai-copilot.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const client_1 = require("@prisma/client");
let AiCopilotController = class AiCopilotController {
    aiCopilotService;
    constructor(aiCopilotService) {
        this.aiCopilotService = aiCopilotService;
    }
    async getIntelligence(complaintId) {
        return await this.aiCopilotService.getIntelligence(complaintId);
    }
    async generateIntelligence(complaintId, req) {
        const result = await this.aiCopilotService.generateIntelligence(complaintId);
        await this.aiCopilotService.trackAnalytics(req.user.userId, complaintId, 'INTELLIGENCE', 10);
        return result;
    }
    async generateResolutionDraft(complaintId, req) {
        const result = await this.aiCopilotService.generateResolutionDraft(complaintId);
        await this.aiCopilotService.trackAnalytics(req.user.userId, complaintId, 'RESOLUTION_DRAFT', 20);
        return result;
    }
    async findSimilar(complaintId, req) {
        const result = await this.aiCopilotService.findSimilarComplaints(complaintId);
        await this.aiCopilotService.trackAnalytics(req.user.userId, complaintId, 'SIMILAR_SEARCH', 5);
        return result;
    }
    async chat(body, req) {
        const result = await this.aiCopilotService.copilotChat(body.complaintId, body.query);
        await this.aiCopilotService.trackAnalytics(req.user.userId, body.complaintId, 'CHAT', 5);
        return result;
    }
};
exports.AiCopilotController = AiCopilotController;
__decorate([
    (0, common_1.Get)('intelligence/:complaintId'),
    (0, roles_decorator_1.Roles)(client_1.Role.OFFICER, client_1.Role.DEPARTMENT_HEAD, client_1.Role.ADMIN),
    __param(0, (0, common_1.Param)('complaintId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AiCopilotController.prototype, "getIntelligence", null);
__decorate([
    (0, common_1.Post)('intelligence/:complaintId'),
    (0, roles_decorator_1.Roles)(client_1.Role.OFFICER, client_1.Role.DEPARTMENT_HEAD, client_1.Role.ADMIN),
    __param(0, (0, common_1.Param)('complaintId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AiCopilotController.prototype, "generateIntelligence", null);
__decorate([
    (0, common_1.Post)('resolution-draft/:complaintId'),
    (0, roles_decorator_1.Roles)(client_1.Role.OFFICER, client_1.Role.DEPARTMENT_HEAD, client_1.Role.ADMIN),
    __param(0, (0, common_1.Param)('complaintId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AiCopilotController.prototype, "generateResolutionDraft", null);
__decorate([
    (0, common_1.Get)('similar/:complaintId'),
    (0, roles_decorator_1.Roles)(client_1.Role.OFFICER, client_1.Role.DEPARTMENT_HEAD, client_1.Role.ADMIN),
    __param(0, (0, common_1.Param)('complaintId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AiCopilotController.prototype, "findSimilar", null);
__decorate([
    (0, common_1.Post)('chat'),
    (0, roles_decorator_1.Roles)(client_1.Role.OFFICER, client_1.Role.DEPARTMENT_HEAD, client_1.Role.ADMIN),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AiCopilotController.prototype, "chat", null);
exports.AiCopilotController = AiCopilotController = __decorate([
    (0, common_1.Controller)('ai-copilot'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [ai_copilot_service_1.AiCopilotService])
], AiCopilotController);
//# sourceMappingURL=ai-copilot.controller.js.map