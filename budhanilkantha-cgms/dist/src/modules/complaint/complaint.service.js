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
exports.ComplaintService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/services/prisma.service");
const client_1 = require("@prisma/client");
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
            await this.notificationService.create(citizenId, 'Complaint Submitted', `Your grievance (ID: ${trackingNumber}) has been successfully submitted.`);
            this.eventEmitter.emit('complaint.created', {
                complaintId: complaint.id,
            });
            return complaint;
        });
    }
    async findAll(filters) {
        const where = {};
        if (filters.status)
            where.status = filters.status;
        if (filters.priority)
            where.priority = filters.priority;
        if (filters.departmentId)
            where.departmentId = filters.departmentId;
        if (filters.officerId)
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
            },
        });
        if (!complaint)
            throw new common_1.NotFoundException('Complaint not found');
        return complaint;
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