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
exports.AdminRoutingService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/services/prisma.service");
const officer_assignment_service_1 = require("./officer-assignment.service");
const client_1 = require("@prisma/client");
let AdminRoutingService = class AdminRoutingService {
    prisma;
    officerAssignmentService;
    constructor(prisma, officerAssignmentService) {
        this.prisma = prisma;
        this.officerAssignmentService = officerAssignmentService;
    }
    async getRoutingQueue(query) {
        const page = query.page || 1;
        const limit = query.limit || 10;
        const { status, urgency, departmentId, complaintId, minConfidence, maxConfidence, } = query;
        const skip = (page - 1) * limit;
        const where = {
            isCurrent: true,
        };
        if (status)
            where.status = status;
        if (urgency)
            where.aiUrgency = urgency;
        if (departmentId)
            where.targetDepartmentId = departmentId;
        if (complaintId)
            where.complaintId = complaintId;
        if (minConfidence !== undefined)
            where.finalConfidence = { gte: minConfidence };
        if (maxConfidence !== undefined)
            where.finalConfidence = { ...where.finalConfidence, lte: maxConfidence };
        const [total, items] = await Promise.all([
            this.prisma.complaintRouting.count({ where }),
            this.prisma.complaintRouting.findMany({
                where,
                skip,
                take: limit,
                include: {
                    complaint: {
                        include: {
                            citizen: { select: { fullName: true, phoneNumber: true } },
                        },
                    },
                    targetDepartment: { select: { name: true, code: true } },
                    targetOfficer: { select: { fullName: true } },
                },
                orderBy: { createdAt: 'desc' },
            }),
        ]);
        return {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
            items: items.map((item) => ({
                id: item.id,
                complaintId: item.complaintId,
                trackingNumber: item.complaint.trackingNumber,
                citizen: item.complaint.citizen.fullName,
                currentDepartment: item.targetDepartment?.name,
                currentOfficer: item.targetOfficer?.fullName,
                aiDepartment: item.aiDepartmentNameSnapshot,
                finalConfidence: item.finalConfidence,
                aiUrgency: item.aiUrgency,
                routingStatus: item.status,
                createdAt: item.createdAt,
            })),
        };
    }
    async getRoutingHistory(complaintId) {
        const history = await this.prisma.complaintRouting.findMany({
            where: { complaintId },
            include: {
                targetDepartment: { select: { name: true } },
                targetOfficer: { select: { fullName: true } },
                actor: { select: { fullName: true, role: true } },
            },
            orderBy: { version: 'asc' },
        });
        return history.map((h) => ({
            version: h.version,
            status: h.status,
            department: h.targetDepartment?.name,
            officer: h.targetOfficer?.fullName,
            actor: h.actor?.fullName || 'System (AI)',
            actorRole: h.actor?.role,
            comment: h.comment,
            confidence: h.finalConfidence,
            urgency: h.aiUrgency,
            timestamp: h.createdAt,
        }));
    }
    async getAiInsights(complaintId) {
        const aiVersion = await this.prisma.complaintRouting.findFirst({
            where: {
                complaintId,
                status: { in: [client_1.RoutingStatus.AI_ASSIGNED, client_1.RoutingStatus.FAILED_AI] },
            },
            orderBy: { version: 'asc' },
        });
        if (!aiVersion)
            throw new common_1.NotFoundException('Authoritative AI routing version not found');
        return {
            aiReasoning: aiVersion.aiReasoning,
            aiAlternatives: aiVersion.aiAlternatives,
            aiConfidence: aiVersion.aiConfidence,
            systemConfidence: aiVersion.systemConfidence,
            finalConfidence: aiVersion.finalConfidence,
            aiPromptVersion: aiVersion.aiPromptVersion,
            aiModel: aiVersion.aiModel,
        };
    }
    async approveRouting(complaintId, actorId, dto) {
        const current = await this.prisma.complaintRouting.findFirst({
            where: { complaintId, isCurrent: true },
        });
        if (!current)
            throw new common_1.NotFoundException('Current routing not found');
        if (current.status !== client_1.RoutingStatus.AI_ASSIGNED) {
            throw new common_1.BadRequestException(`Approval is only permitted for status AI_ASSIGNED. Current status: ${current.status}`);
        }
        return this.prisma.$transaction(async (tx) => {
            const updateResult = await tx.complaintRouting.updateMany({
                where: { id: current.id, isCurrent: true },
                data: { isCurrent: false },
            });
            if (updateResult.count === 0) {
                throw new common_1.ConflictException('Routing state was modified by another administrator');
            }
            return tx.complaintRouting.create({
                data: {
                    complaintId,
                    version: current.version + 1,
                    isCurrent: true,
                    status: client_1.RoutingStatus.ADMIN_APPROVED,
                    actorId,
                    comment: dto.comment,
                    aiDepartmentId: current.aiDepartmentId,
                    aiDepartmentNameSnapshot: current.aiDepartmentNameSnapshot,
                    aiConfidence: current.aiConfidence,
                    systemConfidence: current.systemConfidence,
                    finalConfidence: current.finalConfidence,
                    aiUrgency: current.aiUrgency,
                    aiReasoning: current.aiReasoning,
                    aiAlternatives: current.aiAlternatives,
                    aiModel: current.aiModel,
                    aiPromptVersion: current.aiPromptVersion,
                    targetDepartmentId: current.targetDepartmentId,
                    targetOfficerId: current.targetOfficerId,
                },
            });
        });
    }
    async reassignRouting(complaintId, actorId, dto) {
        const current = await this.prisma.complaintRouting.findFirst({
            where: { complaintId, isCurrent: true },
        });
        if (!current)
            throw new common_1.NotFoundException('Current routing not found');
        if (current.status === client_1.RoutingStatus.ADMIN_REASSIGNED ||
            current.status === client_1.RoutingStatus.ADMIN_APPROVED) {
            throw new common_1.BadRequestException(`Cannot reassign once routing is in status ${current.status}`);
        }
        const targetDept = await this.prisma.department.findUnique({
            where: { id: dto.targetDepartmentId },
        });
        if (!targetDept)
            throw new common_1.NotFoundException(`Target department ${dto.targetDepartmentId} not found`);
        let targetOfficerId = dto.targetOfficerId;
        if (targetOfficerId) {
            const officer = await this.prisma.user.findFirst({
                where: {
                    id: targetOfficerId,
                    departmentId: dto.targetDepartmentId,
                    role: 'OFFICER',
                },
            });
            if (!officer)
                throw new common_1.BadRequestException(`Officer ${targetOfficerId} does not belong to department ${dto.targetDepartmentId}`);
        }
        else {
            const result = await this.officerAssignmentService.findLeastWorkloadOfficer(dto.targetDepartmentId);
            targetOfficerId = result ?? undefined;
        }
        return this.prisma.$transaction(async (tx) => {
            const updateResult = await tx.complaintRouting.updateMany({
                where: { id: current.id, isCurrent: true },
                data: { isCurrent: false },
            });
            if (updateResult.count === 0) {
                throw new common_1.ConflictException('Routing state was modified by another administrator');
            }
            const newRouting = await tx.complaintRouting.create({
                data: {
                    complaintId,
                    version: current.version + 1,
                    isCurrent: true,
                    status: client_1.RoutingStatus.ADMIN_REASSIGNED,
                    actorId,
                    comment: dto.reason,
                    targetDepartmentId: dto.targetDepartmentId,
                    targetOfficerId: targetOfficerId,
                    aiDepartmentId: current.aiDepartmentId,
                    aiDepartmentNameSnapshot: current.aiDepartmentNameSnapshot,
                    aiConfidence: current.aiConfidence,
                    systemConfidence: current.systemConfidence,
                    finalConfidence: current.finalConfidence,
                    aiUrgency: current.aiUrgency,
                },
            });
            const isDeptChanged = current.targetDepartmentId !== dto.targetDepartmentId;
            const isOfficerChanged = current.targetOfficerId !== targetOfficerId;
            if (isDeptChanged || isOfficerChanged) {
                await tx.routingFeedback.create({
                    data: {
                        complaintRoutingId: current.id,
                        originalDepartmentId: current.targetDepartmentId,
                        finalDepartmentId: dto.targetDepartmentId,
                        originalOfficerId: current.targetOfficerId,
                        finalOfficerId: targetOfficerId,
                        feedbackType: isDeptChanged ? 'DEPARTMENT_REASSIGNMENT' : 'OFFICER_REASSIGNMENT',
                        feedbackCategory: isDeptChanged ? 'MISROUTED_DEPARTMENT' : 'WRONG_OFFICER',
                        feedbackReason: dto.reason,
                        comment: dto.reason,
                        createdById: actorId,
                    },
                });
            }
            await tx.complaint.update({
                where: { id: complaintId },
                data: {
                    departmentId: dto.targetDepartmentId,
                    officerId: targetOfficerId,
                    status: client_1.ComplaintStatus.ASSIGNED,
                },
            });
            if (targetOfficerId) {
                await tx.user.update({
                    where: { id: targetOfficerId },
                    data: { lastAssignedAt: new Date() },
                });
            }
            return newRouting;
        });
    }
    async getAnalyticsFoundation() {
        const reviewedPopulation = await this.prisma.complaintRouting.findMany({
            where: {
                status: {
                    in: [client_1.RoutingStatus.ADMIN_APPROVED, client_1.RoutingStatus.ADMIN_REASSIGNED],
                },
            },
            select: { status: true, finalConfidence: true },
        });
        const totalReviewed = reviewedPopulation.length;
        if (totalReviewed === 0) {
            const confidenceAggZero = await this.prisma.complaintRouting.aggregate({
                where: { status: { not: client_1.RoutingStatus.PENDING_AI } },
                _avg: { finalConfidence: true },
            });
            return {
                totalReviewed: 0,
                aiAccuracy: 0,
                overrideRate: 0,
                avgConfidence: confidenceAggZero._avg.finalConfidence || 0,
                routingVolumeByStatus: await this.getRoutingVolumeByStatus(),
            };
        }
        const approvedCount = reviewedPopulation.filter((r) => r.status === client_1.RoutingStatus.ADMIN_APPROVED).length;
        const reassignedCount = reviewedPopulation.filter((r) => r.status === client_1.RoutingStatus.ADMIN_REASSIGNED).length;
        const aiAccuracy = (approvedCount / totalReviewed) * 100;
        const overrideRate = (reassignedCount / totalReviewed) * 100;
        const confidenceAgg = await this.prisma.complaintRouting.aggregate({
            where: { status: { not: client_1.RoutingStatus.PENDING_AI } },
            _avg: { finalConfidence: true },
        });
        return {
            totalReviewed,
            aiAccuracy,
            overrideRate,
            avgConfidence: confidenceAgg._avg.finalConfidence || 0,
            routingVolumeByStatus: await this.getRoutingVolumeByStatus(),
        };
    }
    async getRoutingVolumeByStatus() {
        const counts = await Promise.all([
            this.prisma.complaintRouting.count({
                where: { isCurrent: true, status: client_1.RoutingStatus.AI_ASSIGNED },
            }),
            this.prisma.complaintRouting.count({
                where: { isCurrent: true, status: client_1.RoutingStatus.ADMIN_APPROVED },
            }),
            this.prisma.complaintRouting.count({
                where: { isCurrent: true, status: client_1.RoutingStatus.ADMIN_REASSIGNED },
            }),
            this.prisma.complaintRouting.count({
                where: { isCurrent: true, status: client_1.RoutingStatus.FAILED_AI },
            }),
        ]);
        return {
            AI_ASSIGNED: counts[0],
            ADMIN_APPROVED: counts[1],
            ADMIN_REASSIGNED: counts[2],
            FAILED_AI: counts[3],
        };
    }
};
exports.AdminRoutingService = AdminRoutingService;
exports.AdminRoutingService = AdminRoutingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        officer_assignment_service_1.OfficerAssignmentService])
], AdminRoutingService);
//# sourceMappingURL=admin-routing.service.js.map