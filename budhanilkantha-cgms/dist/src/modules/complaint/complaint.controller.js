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
exports.ComplaintController = void 0;
const common_1 = require("@nestjs/common");
const complaint_service_1 = require("./complaint.service");
const complaint_dto_1 = require("./dto/complaint.dto");
const swagger_1 = require("@nestjs/swagger");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const platform_express_1 = require("@nestjs/platform-express");
const multer_1 = require("multer");
const path_1 = require("path");
const fs_1 = require("fs");
let ComplaintController = class ComplaintController {
    complaintService;
    constructor(complaintService) {
        this.complaintService = complaintService;
    }
    async create(req, body, files) {
        const citizenId = req.user.id;
        console.log('--- NEW COMPLAINT REQUEST ---');
        console.log('Body:', body);
        console.log('Files:', files?.length || 0);
        const data = body || {};
        if (!data.title || !data.description || !data.category) {
            throw new common_1.BadRequestException('Required fields missing: title, description, and category are mandatory.');
        }
        const createDto = {
            title: data.title,
            description: data.description,
            category: data.category,
            location: data.location,
            wardNumber: data.wardNumber ? Number(data.wardNumber) : undefined,
            latitude: data.latitude ? Number(data.latitude) : undefined,
            longitude: data.longitude ? Number(data.longitude) : undefined,
            priority: data.priority,
        };
        return this.complaintService.create(citizenId, createDto, files);
    }
    async findAll(req, query) {
        return this.complaintService.findAll(req.user, query);
    }
    async getMyComplaints(req) {
        const citizenId = req.user.id;
        return this.complaintService.getCitizenComplaints(citizenId);
    }
    async getOfficerStats(req) {
        return this.complaintService.getOfficerDashboardStats(req.user.id, req.user.role, req.user.departmentId);
    }
    async findByToken(token) {
        return this.complaintService.findByToken(token);
    }
    async getMapData(query) {
        return this.complaintService.getMapData(query);
    }
    async getStats() {
        return this.complaintService.getStats();
    }
    async findOne(id) {
        return this.complaintService.findOne(id);
    }
    async updateStatus(req, id, updateStatusDto) {
        const actorId = req.user.id;
        const actorRole = req.user.role;
        return this.complaintService.updateStatus(id, actorId, actorRole, updateStatusDto);
    }
    async addEvidence(req, id, body, files) {
        return this.complaintService.addEvidence(id, req.user.id, body, files);
    }
    async verifyResolution(req, id, dto) {
        return this.complaintService.verifyResolution(id, req.user.id, dto.status, dto.comment);
    }
    async submitFeedback(req, id, dto) {
        return this.complaintService.submitFeedback(id, req.user.id, dto.rating, dto.comment);
    }
};
exports.ComplaintController = ComplaintController;
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)(),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiOperation)({ summary: 'Submit a new complaint' }),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('attachments', 10, {
        storage: (0, multer_1.diskStorage)({
            destination: (req, file, cb) => {
                const uploadPath = './uploads';
                if (!(0, fs_1.existsSync)(uploadPath)) {
                    (0, fs_1.mkdirSync)(uploadPath);
                }
                cb(null, uploadPath);
            },
            filename: (req, file, cb) => {
                const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
                cb(null, `${file.fieldname}-${uniqueSuffix}${(0, path_1.extname)(file.originalname)}`);
            },
        }),
    })),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Array]),
    __metadata("design:returntype", Promise)
], ComplaintController.prototype, "create", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all complaints (with filters)' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ComplaintController.prototype, "findAll", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('my'),
    (0, swagger_1.ApiOperation)({ summary: 'Get complaints submitted by the current citizen' }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ComplaintController.prototype, "getMyComplaints", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('officer-stats'),
    (0, swagger_1.ApiOperation)({ summary: 'Get dashboard stats for officer/dept head' }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ComplaintController.prototype, "getOfficerStats", null);
__decorate([
    (0, common_1.Get)('track/:token'),
    (0, swagger_1.ApiOperation)({ summary: 'Public tracking by token' }),
    __param(0, (0, common_1.Param)('token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ComplaintController.prototype, "findByToken", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('map'),
    (0, swagger_1.ApiOperation)({ summary: 'Get geocoded complaints for mapping' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ComplaintController.prototype, "getMapData", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('stats'),
    (0, swagger_1.ApiOperation)({ summary: 'Get complaint statistics' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ComplaintController.prototype, "getStats", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get complaint details by ID' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ComplaintController.prototype, "findOne", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Patch)(':id/status'),
    (0, swagger_1.ApiOperation)({ summary: 'Update complaint status (Admin/Officer only)' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, complaint_dto_1.UpdateComplaintStatusDto]),
    __metadata("design:returntype", Promise)
], ComplaintController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)(':id/evidence'),
    (0, swagger_1.ApiConsumes)('multipart/form-data'),
    (0, swagger_1.ApiOperation)({ summary: 'Upload resolution evidence' }),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('evidence', 5, {
        storage: (0, multer_1.diskStorage)({
            destination: './uploads',
            filename: (req, file, cb) => {
                const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
                cb(null, `evidence-${uniqueSuffix}${(0, path_1.extname)(file.originalname)}`);
            },
        }),
    })),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, common_1.UploadedFiles)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, complaint_dto_1.AddEvidenceDto, Array]),
    __metadata("design:returntype", Promise)
], ComplaintController.prototype, "addEvidence", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)(':id/verify'),
    (0, swagger_1.ApiOperation)({ summary: 'Citizen verify resolution' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, complaint_dto_1.VerifyResolutionDto]),
    __metadata("design:returntype", Promise)
], ComplaintController.prototype, "verifyResolution", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)(':id/feedback'),
    (0, swagger_1.ApiOperation)({ summary: 'Citizen submit feedback' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, complaint_dto_1.SubmitFeedbackDto]),
    __metadata("design:returntype", Promise)
], ComplaintController.prototype, "submitFeedback", null);
exports.ComplaintController = ComplaintController = __decorate([
    (0, swagger_1.ApiTags)('Complaints'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('complaints'),
    __metadata("design:paramtypes", [complaint_service_1.ComplaintService])
], ComplaintController);
//# sourceMappingURL=complaint.controller.js.map