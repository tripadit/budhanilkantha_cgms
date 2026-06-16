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
var SlaService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SlaService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/services/prisma.service");
const client_1 = require("@prisma/client");
const notification_service_1 = require("../notification/notification.service");
const event_emitter_1 = require("@nestjs/event-emitter");
let SlaService = SlaService_1 = class SlaService {
    prisma;
    notificationService;
    logger = new common_1.Logger(SlaService_1.name);
    constructor(prisma, notificationService) {
        this.prisma = prisma;
        this.notificationService = notificationService;
    }
    async getConfigs() {
        const departments = await this.prisma.department.findMany({
            include: { departmentSla: true },
        });
        return departments.map((dept) => ({
            departmentId: dept.id,
            departmentName: dept.name,
            targetHours: dept.departmentSla?.targetHours ?? 72,
            warningHours: dept.departmentSla?.warningHours ?? 48,
            escalationHours: dept.departmentSla?.escalationHours ?? 96,
            isActive: dept.departmentSla?.isActive ?? true,
        }));
    }
    async updateConfig(departmentId, dto) {
        return this.prisma.departmentSla.upsert({
            where: { departmentId },
            update: dto,
            create: {
                departmentId,
                ...dto,
            },
        });
    }
    async handleComplaintEvents(payload) {
        await this.calculateComplaintSla(payload.complaintId);
    }
    async calculateComplaintSla(complaintId) {
        const complaint = await this.prisma.complaint.findUnique({
            where: { id: complaintId },
            include: { department: { include: { departmentSla: true } } },
        });
        if (!complaint || !complaint.departmentId)
            return;
        const sla = complaint.department?.departmentSla;
        const targetHours = sla?.targetHours ?? 72;
        const warningHours = sla?.warningHours ?? 48;
        const createdAt = new Date(complaint.createdAt);
        const now = new Date();
        const elapsedMs = now.getTime() - createdAt.getTime();
        const elapsedHours = elapsedMs / (1000 * 60 * 60);
        let status = client_1.SlaStatus.ON_TRACK;
        if (elapsedHours >= targetHours) {
            status = client_1.SlaStatus.BREACHED;
        }
        else if (elapsedHours >= warningHours) {
            status = client_1.SlaStatus.WARNING;
        }
        const slaDeadline = new Date(createdAt.getTime() + targetHours * 60 * 60 * 1000);
        await this.prisma.complaint.update({
            where: { id: complaintId },
            data: {
                slaStatus: status,
                slaDeadline,
                slaBreachedAt: status === client_1.SlaStatus.BREACHED ? (complaint.slaBreachedAt ?? now) : null,
            },
        });
        if (status === client_1.SlaStatus.BREACHED && complaint.slaStatus !== client_1.SlaStatus.BREACHED) {
            await this.triggerEscalation(complaint);
        }
        return {
            status,
            elapsedHours,
            remainingHours: Math.max(0, targetHours - elapsedHours),
            deadline: slaDeadline,
        };
    }
    async triggerEscalation(complaint) {
        this.logger.warn(`SLA BREACH: Complaint ${complaint.trackingNumber} has breached SLA.`);
        if (complaint.department?.headId) {
            await this.notificationService.create(complaint.department.headId, 'SLA BREACH ALERT', `Grievance ${complaint.trackingNumber} has exceeded the resolution target. Urgent action required.`);
        }
        await this.prisma.complaint.update({
            where: { id: complaint.id },
            data: { status: client_1.ComplaintStatus.ESCALATED },
        });
        await this.prisma.complaintTimeline.create({
            data: {
                complaintId: complaint.id,
                status: client_1.ComplaintStatus.ESCALATED,
                comment: 'Automated SLA Escalation: Target resolution time exceeded.',
                actorId: 'SYSTEM',
            },
        });
    }
    async runSlaCheck() {
        this.logger.log('Running periodic SLA check for all open complaints...');
        const openComplaints = await this.prisma.complaint.findMany({
            where: {
                status: {
                    notIn: [
                        client_1.ComplaintStatus.RESOLVED,
                        client_1.ComplaintStatus.CLOSED,
                        client_1.ComplaintStatus.REJECTED,
                    ],
                },
            },
        });
        for (const complaint of openComplaints) {
            await this.calculateComplaintSla(complaint.id);
        }
        this.logger.log(`SLA check completed for ${openComplaints.length} complaints.`);
    }
};
exports.SlaService = SlaService;
__decorate([
    (0, event_emitter_1.OnEvent)('complaint.created'),
    (0, event_emitter_1.OnEvent)('complaint.assigned'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SlaService.prototype, "handleComplaintEvents", null);
exports.SlaService = SlaService = SlaService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notification_service_1.NotificationService])
], SlaService);
//# sourceMappingURL=sla.service.js.map