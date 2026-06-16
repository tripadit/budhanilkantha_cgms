"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ComplaintService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/services/prisma.service");
const client_1 = require("@prisma/client");
const crypto = __importStar(require("crypto"));
const notification_service_1 = require("../notification/notification.service");
const event_emitter_1 = require("@nestjs/event-emitter");
let ComplaintService = class ComplaintService {
    prisma;
    notificationService;
    eventEmitter;
    constructor(prisma, notificationService, eventEmitter) {
        this.prisma = prisma;
        this.notificationService = notificationService;
        this.eventEmitter = eventEmitter;
    }
    async create(citizenId, dto, files = []) {
        const trackingNumber = `BNK-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const publicToken = crypto.randomBytes(16).toString('hex');
        console.log('ComplaintService.create called with:', {
            citizenId,
            dto,
            filesCount: files?.length,
        });
        return this.prisma.$transaction(async (tx) => {
            const complaint = await tx.complaint.create({
                data: {
                    title: dto.title,
                    description: dto.description,
                    category: dto.category,
                    location: dto.location,
                    latitude: dto.latitude,
                    longitude: dto.longitude,
                    wardNumber: dto.wardNumber ? Number(dto.wardNumber) : null,
                    priority: dto.priority || client_1.Priority.MEDIUM,
                    trackingNumber,
                    publicToken,
                    citizenId,
                    status: client_1.ComplaintStatus.SUBMITTED,
                },
            });
            await tx.complaintRouting.create({
                data: {
                    complaintId: complaint.id,
                    version: 1,
                    isCurrent: true,
                    status: client_1.RoutingStatus.PENDING_AI,
                },
            });
            if (files && files.length > 0) {
                await tx.attachment.createMany({
                    data: files.map((file) => ({
                        complaintId: complaint.id,
                        url: `/uploads/${file.filename}`,
                        fileName: file.originalname,
                        fileType: file.mimetype,
                    })),
                });
            }
            await tx.complaintTimeline.create({
                data: {
                    complaintId: complaint.id,
                    status: complaint.status,
                    comment: 'Complaint submitted and queued for AI routing.',
                    actorId: citizenId,
                },
            });
            await this.notificationService.create(citizenId, 'Complaint Submitted', `Your grievance (ID: ${trackingNumber}) has been successfully submitted. Track it here: /track/${publicToken}`);
            this.eventEmitter.emit('complaint.created', {
                complaintId: complaint.id,
            });
            return complaint;
        });
    }
    async findAll(user, filters) {
        const where = {};
        if (user.role === client_1.Role.DEPARTMENT_HEAD) {
            if (!user.departmentId)
                throw new common_1.BadRequestException('Department head has no department assigned');
            where.departmentId = user.departmentId;
        }
        else if (user.role === client_1.Role.OFFICER) {
            where.officerId = user.id;
        }
        if (filters.status)
            where.status = filters.status;
        if (filters.priority)
            where.priority = filters.priority;
        if (filters.departmentId && user.role === client_1.Role.ADMIN)
            where.departmentId = filters.departmentId;
        if (filters.officerId && (user.role === client_1.Role.ADMIN || user.role === client_1.Role.DEPARTMENT_HEAD))
            where.officerId = filters.officerId;
        if (filters.wardNumber)
            where.wardNumber = parseInt(filters.wardNumber);
        if (filters.category)
            where.category = filters.category;
        return this.prisma.complaint.findMany({
            where,
            include: {
                citizen: { select: { fullName: true, phoneNumber: true } },
                department: true,
                officer: { select: { fullName: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findOne(id) {
        const complaint = await this.prisma.complaint.findUnique({
            where: { id },
            include: {
                citizen: { select: { fullName: true, phoneNumber: true } },
                department: true,
                officer: { select: { fullName: true } },
                timeline: { orderBy: { createdAt: 'desc' } },
                attachments: true,
                feedback: true,
                tickets: true,
                evidence: { include: { uploadedBy: { select: { fullName: true } } } },
                routingHistory: {
                    where: { isCurrent: true },
                    include: { targetDepartment: true, targetOfficer: true }
                }
            },
        });
        if (!complaint)
            throw new common_1.NotFoundException('Complaint not found');
        return complaint;
    }
    async findByToken(token) {
        const complaint = await this.prisma.complaint.findUnique({
            where: { publicToken: token },
            include: {
                department: true,
                officer: { select: { fullName: true } },
                timeline: { orderBy: { createdAt: 'desc' } },
                evidence: true,
            }
        });
        if (!complaint)
            throw new common_1.NotFoundException('Invalid tracking token');
        return {
            id: complaint.id,
            trackingNumber: complaint.trackingNumber,
            title: complaint.title,
            description: complaint.description,
            status: complaint.status,
            createdAt: complaint.createdAt,
            category: complaint.category,
            department: complaint.department?.name,
            officer: complaint.officer?.fullName,
            timeline: complaint.timeline,
            evidence: complaint.evidence,
            slaDeadline: complaint.slaDeadline
        };
    }
    async getStats() {
        const total = await this.prisma.complaint.count();
        const statusCounts = await this.prisma.complaint.groupBy({
            by: ['status'],
            _count: true,
        });
        const priorityCounts = await this.prisma.complaint.groupBy({
            by: ['priority'],
            _count: true,
        });
        const categoryCounts = await this.prisma.complaint.groupBy({
            by: ['category'],
            _count: true,
        });
        const wardCounts = await this.prisma.complaint.groupBy({
            by: ['wardNumber'],
            _count: true,
        });
        const feedbackStats = await this.prisma.feedback.aggregate({
            _avg: { rating: true },
            _count: { id: true },
        });
        return {
            total,
            status: statusCounts.reduce((acc, curr) => ({ ...acc, [curr.status]: curr._count }), {}),
            priority: priorityCounts.reduce((acc, curr) => ({ ...acc, [curr.priority]: curr._count }), {}),
            categories: categoryCounts.map((c) => ({
                name: c.category,
                value: c._count,
            })),
            wards: wardCounts.map((w) => ({
                name: `Ward ${w.wardNumber}`,
                value: w._count,
            })),
            satisfactionScore: feedbackStats._avg.rating || 0,
            totalFeedback: feedbackStats._count.id,
        };
    }
    async getOfficerDashboardStats(userId, role, departmentId) {
        const where = {};
        if (role === client_1.Role.OFFICER) {
            where.officerId = userId;
        }
        else if (role === client_1.Role.DEPARTMENT_HEAD) {
            where.departmentId = departmentId;
        }
        const totalAssigned = await this.prisma.complaint.count({ where });
        const resolvedThisMonth = await this.prisma.complaint.count({
            where: {
                ...where,
                status: client_1.ComplaintStatus.RESOLVED,
                updatedAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
            }
        });
        const pendingReview = await this.prisma.complaint.count({
            where: { ...where, status: client_1.ComplaintStatus.SUBMITTED }
        });
        const inProgress = await this.prisma.complaint.count({
            where: { ...where, status: client_1.ComplaintStatus.IN_PROGRESS }
        });
        const overdue = await this.prisma.complaint.count({
            where: {
                ...where,
                status: { notIn: [client_1.ComplaintStatus.RESOLVED, client_1.ComplaintStatus.CLOSED, client_1.ComplaintStatus.REJECTED] },
                createdAt: { lt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) }
            }
        });
        return {
            totalAssigned,
            resolvedThisMonth,
            pendingReview,
            inProgress,
            overdue
        };
    }
    async addEvidence(complaintId, officerId, dto, files) {
        const complaint = await this.prisma.complaint.findUnique({ where: { id: complaintId } });
        if (!complaint)
            throw new common_1.NotFoundException('Complaint not found');
        return this.prisma.$transaction(async (tx) => {
            const evidence = await tx.resolutionEvidence.createMany({
                data: files.map(file => ({
                    complaintId,
                    url: `/uploads/${file.filename}`,
                    fileName: file.originalname,
                    fileType: file.mimetype,
                    caption: dto.caption,
                    uploadedById: officerId
                }))
            });
            await tx.complaintTimeline.create({
                data: {
                    complaintId,
                    status: complaint.status,
                    comment: `Evidence uploaded: ${dto.caption}`,
                    actorId: officerId
                }
            });
            return evidence;
        });
    }
    async verifyResolution(id, citizenId, status, comment) {
        const complaint = await this.prisma.complaint.findFirst({ where: { id, citizenId } });
        if (!complaint)
            throw new common_1.NotFoundException('Complaint not found');
        const newStatus = status === 'ACCEPTED' ? client_1.ComplaintStatus.CLOSED : client_1.ComplaintStatus.REOPENED;
        return this.prisma.$transaction(async (tx) => {
            const updated = await tx.complaint.update({
                where: { id },
                data: {
                    status: newStatus,
                    verificationStatus: status,
                    verifiedAt: new Date(),
                }
            });
            await tx.complaintTimeline.create({
                data: {
                    complaintId: id,
                    status: newStatus,
                    comment: `Resolution ${status.toLowerCase()} by citizen. ${comment || ''}`,
                    actorId: citizenId,
                }
            });
            return updated;
        });
    }
    async submitFeedback(id, citizenId, rating, comment) {
        const complaint = await this.prisma.complaint.findFirst({ where: { id, citizenId } });
        if (!complaint)
            throw new common_1.NotFoundException('Complaint not found');
        return this.prisma.feedback.create({
            data: {
                complaintId: id,
                rating,
                comment
            }
        });
    }
    async updateStatus(id, actorId, actorRole, dto) {
        const complaint = await this.prisma.complaint.findUnique({ where: { id } });
        if (!complaint)
            throw new common_1.NotFoundException('Complaint not found');
        const newStatus = dto.status || complaint.status;
        return this.prisma.$transaction(async (tx) => {
            const updatedComplaint = await tx.complaint.update({
                where: { id },
                data: {
                    status: newStatus,
                    officerId: dto.officerId || undefined,
                    departmentId: dto.departmentId || undefined,
                },
            });
            const isDeptChanged = dto.departmentId && dto.departmentId !== complaint.departmentId;
            const isOfficerChanged = dto.officerId && dto.officerId !== complaint.officerId;
            if (isDeptChanged || isOfficerChanged) {
                const currentRouting = await tx.complaintRouting.findFirst({
                    where: { complaintId: id, isCurrent: true },
                });
                if (currentRouting) {
                    await tx.routingFeedback.create({
                        data: {
                            complaintRoutingId: currentRouting.id,
                            originalDepartmentId: complaint.departmentId,
                            finalDepartmentId: dto.departmentId || complaint.departmentId,
                            originalOfficerId: complaint.officerId,
                            finalOfficerId: dto.officerId || complaint.officerId,
                            feedbackType: isDeptChanged ? 'DEPARTMENT_REASSIGNMENT' : 'OFFICER_REASSIGNMENT',
                            feedbackCategory: isDeptChanged ? 'MISROUTED_DEPARTMENT' : 'WRONG_OFFICER',
                            feedbackReason: dto.comment || 'Manual status update correction',
                            comment: dto.comment,
                            createdById: actorId,
                        },
                    });
                }
            }
            await tx.complaintTimeline.create({
                data: {
                    complaintId: id,
                    status: newStatus,
                    comment: dto.comment || `Status updated to ${newStatus}`,
                    actorId,
                },
            });
            if (newStatus !== complaint.status) {
                await this.notificationService.create(complaint.citizenId, `Status Update: ${newStatus}`, `Your complaint (ID: ${complaint.trackingNumber}) is now ${newStatus.toLowerCase()}.`);
                this.eventEmitter.emit('complaint.status_updated', { complaintId: id });
            }
            if (dto.officerId && dto.officerId !== complaint.officerId) {
                await this.notificationService.create(dto.officerId, 'New Task Assigned', `You have been assigned a new grievance (ID: ${complaint.trackingNumber}).`);
                this.eventEmitter.emit('complaint.assigned', {
                    complaintId: id,
                    officerId: dto.officerId,
                });
                this.eventEmitter.emit('complaint.assigned_to_citizen', {
                    complaintId: id,
                });
            }
            return updatedComplaint;
        });
    }
    async getCitizenComplaints(citizenId) {
        return this.prisma.complaint.findMany({
            where: { citizenId },
            include: { officer: { select: { fullName: true } }, department: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getMapData(filters) {
        const where = {
            latitude: { not: null },
            longitude: { not: null },
        };
        if (filters.status)
            where.status = filters.status;
        if (filters.category)
            where.category = filters.category;
        if (filters.departmentId)
            where.departmentId = filters.departmentId;
        if (filters.wardNumber)
            where.wardNumber = parseInt(filters.wardNumber);
        return this.prisma.complaint.findMany({
            where,
            select: {
                id: true,
                trackingNumber: true,
                title: true,
                category: true,
                status: true,
                priority: true,
                latitude: true,
                longitude: true,
                department: {
                    select: {
                        name: true,
                    },
                },
            },
        });
    }
};
exports.ComplaintService = ComplaintService;
exports.ComplaintService = ComplaintService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notification_service_1.NotificationService,
        event_emitter_1.EventEmitter2])
], ComplaintService);
//# sourceMappingURL=complaint.service.js.map