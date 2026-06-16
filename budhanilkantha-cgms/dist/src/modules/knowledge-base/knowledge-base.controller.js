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
exports.KnowledgeBaseController = void 0;
const common_1 = require("@nestjs/common");
const knowledge_base_service_1 = require("./knowledge-base.service");
const knowledge_base_dto_1 = require("../ai-copilot/dto/knowledge-base.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const client_1 = require("@prisma/client");
const swagger_1 = require("@nestjs/swagger");
let KnowledgeBaseController = class KnowledgeBaseController {
    kbService;
    constructor(kbService) {
        this.kbService = kbService;
    }
    async create(req, dto) {
        return this.kbService.create(req.user.id, dto);
    }
    async findAll(type, departmentId, isPublished, search) {
        return this.kbService.findAll({
            type,
            departmentId,
            isPublished: isPublished === 'true' ? true : isPublished === 'false' ? false : undefined,
            search,
        });
    }
    async getAnalytics() {
        return this.kbService.getAnalytics();
    }
    async getCoverage() {
        return this.kbService.getCoverage();
    }
    async getRecommendations() {
        return this.kbService.getRecommendations();
    }
    async getKnowledgeGaps() {
        return this.kbService.getKnowledgeGaps();
    }
    async search(req, query) {
        return this.kbService.searchKnowledge(query, req.user);
    }
    async findOne(id) {
        return this.kbService.findOne(id);
    }
    async update(id, dto) {
        return this.kbService.update(id, dto);
    }
    async remove(id) {
        return this.kbService.remove(id);
    }
    async publish(id, isPublished) {
        return this.kbService.publish(id, isPublished);
    }
    async archive(id, isArchived) {
        return this.kbService.archive(id, isArchived);
    }
};
exports.KnowledgeBaseController = KnowledgeBaseController;
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new knowledge article (Admin only)' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, knowledge_base_dto_1.CreateKnowledgeBaseDto]),
    __metadata("design:returntype", Promise)
], KnowledgeBaseController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN, client_1.Role.OFFICER, client_1.Role.DEPARTMENT_HEAD),
    (0, swagger_1.ApiOperation)({ summary: 'List all knowledge articles' }),
    __param(0, (0, common_1.Query)('type')),
    __param(1, (0, common_1.Query)('departmentId')),
    __param(2, (0, common_1.Query)('isPublished')),
    __param(3, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], KnowledgeBaseController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('analytics'),
    (0, roles_decorator_1.Roles)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Get knowledge base usage analytics' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], KnowledgeBaseController.prototype, "getAnalytics", null);
__decorate([
    (0, common_1.Get)('coverage'),
    (0, roles_decorator_1.Roles)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Get knowledge coverage by department' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], KnowledgeBaseController.prototype, "getCoverage", null);
__decorate([
    (0, common_1.Get)('recommendations'),
    (0, roles_decorator_1.Roles)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Get AI-driven knowledge gap recommendations' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], KnowledgeBaseController.prototype, "getRecommendations", null);
__decorate([
    (0, common_1.Get)('gaps'),
    (0, roles_decorator_1.Roles)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Detect knowledge gaps (unanswered queries)' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], KnowledgeBaseController.prototype, "getKnowledgeGaps", null);
__decorate([
    (0, common_1.Get)('search'),
    (0, roles_decorator_1.Roles)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN, client_1.Role.OFFICER, client_1.Role.DEPARTMENT_HEAD),
    (0, swagger_1.ApiOperation)({ summary: 'Full-text search in knowledge base with visibility rules' }),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('q')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], KnowledgeBaseController.prototype, "search", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, roles_decorator_1.Roles)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN, client_1.Role.OFFICER, client_1.Role.DEPARTMENT_HEAD),
    (0, swagger_1.ApiOperation)({ summary: 'Get knowledge article details' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], KnowledgeBaseController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, roles_decorator_1.Roles)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Update knowledge article' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, knowledge_base_dto_1.UpdateKnowledgeBaseDto]),
    __metadata("design:returntype", Promise)
], KnowledgeBaseController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.Roles)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Delete knowledge article' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], KnowledgeBaseController.prototype, "remove", null);
__decorate([
    (0, common_1.Put)(':id/publish'),
    (0, roles_decorator_1.Roles)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Toggle publish status' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('isPublished')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Boolean]),
    __metadata("design:returntype", Promise)
], KnowledgeBaseController.prototype, "publish", null);
__decorate([
    (0, common_1.Put)(':id/archive'),
    (0, roles_decorator_1.Roles)(client_1.Role.ADMIN, client_1.Role.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Toggle archive status' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('isArchived')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Boolean]),
    __metadata("design:returntype", Promise)
], KnowledgeBaseController.prototype, "archive", null);
exports.KnowledgeBaseController = KnowledgeBaseController = __decorate([
    (0, swagger_1.ApiTags)('Knowledge Base'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('knowledge-base'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [knowledge_base_service_1.KnowledgeBaseService])
], KnowledgeBaseController);
//# sourceMappingURL=knowledge-base.controller.js.map