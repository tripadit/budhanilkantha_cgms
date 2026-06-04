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
var NotificationListener_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationListener = void 0;
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const notification_manager_1 = require("./notification.manager");
const whatsapp_templates_1 = require("./templates/whatsapp.templates");
const prisma_service_1 = require("../../common/services/prisma.service");
const config_1 = require("@nestjs/config");
let NotificationListener = NotificationListener_1 = class NotificationListener {
    notificationManager;
    prisma;
    configService;
    logger = new common_1.Logger(NotificationListener_1.name);
    constructor(notificationManager, prisma, configService) {
        this.notificationManager = notificationManager;
        this.prisma = prisma;
        this.configService = configService;
    }
    async handleComplaintCreated(payload) {
        this.logger.log(`Handling complaint.created event for complaint ${payload.complaintId}`);
        const complaint = await this.prisma.complaint.findUnique({
            where: { id: payload.complaintId },
            include: { citizen: true, department: true },
        });
        if (!complaint)
            return;
        const officersToNotify = await this.prisma.user.findMany({
            where: {
                OR: [
                    { role: 'SUPER_ADMIN' },
                    { departmentId: complaint.departmentId, role: 'OFFICER' },
                ],
            },
        });
        const templateName = this.configService.get('WHATSAPP_TEMPLATE_ASSIGNED') ||
            'complaint_assigned';
        for (const officer of officersToNotify) {
            if (officer.phoneNumber) {
                const whatsappPayload = whatsapp_templates_1.WhatsAppTemplates.complaintAssigned(templateName, officer.phoneNumber, {
                    officerName: officer.fullName,
                    category: complaint.category,
                    complaintId: complaint.trackingNumber,
                    priority: complaint.priority,
                    link: `${process.env.DASHBOARD_URL || 'http://localhost:3000'}/officer/tickets`,
                });
                await this.notificationManager.send('WHATSAPP', { phone: officer.phoneNumber, type: 'OFFICER' }, { type: 'NEW_COMPLAINT_FILED', complaintId: complaint.id }, whatsappPayload);
            }
        }
    }
    async handleComplaintAssigned(payload) {
        this.logger.log(`Handling complaint.assigned event for complaint ${payload.complaintId}`);
        const complaint = await this.prisma.complaint.findUnique({
            where: { id: payload.complaintId },
            include: {
                officer: true,
                department: true,
            },
        });
        if (!complaint || !complaint.officer?.phoneNumber) {
            this.logger.warn(`Complaint ${payload.complaintId} or officer not found, or officer has no phone number.`);
            return;
        }
        const templateName = this.configService.get('WHATSAPP_TEMPLATE_ASSIGNED') ||
            'complaint_assigned';
        const whatsappPayload = whatsapp_templates_1.WhatsAppTemplates.complaintAssigned(templateName, complaint.officer.phoneNumber, {
            officerName: complaint.officer.fullName,
            category: complaint.category,
            complaintId: complaint.trackingNumber,
            priority: complaint.priority,
            link: `${process.env.DASHBOARD_URL || 'http://localhost:3000'}/officer/tickets`,
        });
        await this.notificationManager.send('WHATSAPP', { phone: complaint.officer.phoneNumber, type: 'OFFICER' }, { type: 'COMPLAINT_ASSIGNED_TO_OFFICER', complaintId: complaint.id }, whatsappPayload);
    }
    async handleComplaintAssignedToCitizen(payload) {
        this.logger.log(`Handling complaint.assigned_to_citizen event for complaint ${payload.complaintId}`);
        const complaint = await this.prisma.complaint.findUnique({
            where: { id: payload.complaintId },
            include: { citizen: true, officer: true },
        });
        if (!complaint || !complaint.citizen.phoneNumber || !complaint.officer)
            return;
        const templateName = this.configService.get('WHATSAPP_TEMPLATE_STATUS') ||
            'complaint_status_update';
        const whatsappPayload = whatsapp_templates_1.WhatsAppTemplates.statusUpdate(templateName, complaint.citizen.phoneNumber, {
            complaintId: complaint.trackingNumber,
            status: `ASSIGNED to ${complaint.officer.fullName}`,
            updatedAt: complaint.updatedAt.toLocaleString(),
        });
        await this.notificationManager.send('WHATSAPP', { phone: complaint.citizen.phoneNumber, type: 'CITIZEN' }, { type: 'OFFICER_ASSIGNED_NOTIFICATION', complaintId: complaint.id }, whatsappPayload);
    }
    async handleComplaintStatusUpdated(payload) {
        this.logger.log(`Handling complaint.status_updated event for complaint ${payload.complaintId}`);
        const complaint = await this.prisma.complaint.findUnique({
            where: { id: payload.complaintId },
            include: { citizen: true },
        });
        if (!complaint || !complaint.citizen.phoneNumber) {
            this.logger.warn(`Complaint ${payload.complaintId} or citizen not found, or citizen has no phone number.`);
            return;
        }
        const templateName = this.configService.get('WHATSAPP_TEMPLATE_STATUS') ||
            'complaint_status_update';
        const whatsappPayload = whatsapp_templates_1.WhatsAppTemplates.statusUpdate(templateName, complaint.citizen.phoneNumber, {
            complaintId: complaint.trackingNumber,
            status: complaint.status,
            updatedAt: complaint.updatedAt.toLocaleString(),
        });
        await this.notificationManager.send('WHATSAPP', { phone: complaint.citizen.phoneNumber, type: 'CITIZEN' }, { type: 'STATUS_UPDATED', complaintId: complaint.id }, whatsappPayload);
    }
};
exports.NotificationListener = NotificationListener;
__decorate([
    (0, event_emitter_1.OnEvent)('complaint.created', { async: true }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationListener.prototype, "handleComplaintCreated", null);
__decorate([
    (0, event_emitter_1.OnEvent)('complaint.assigned', { async: true }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationListener.prototype, "handleComplaintAssigned", null);
__decorate([
    (0, event_emitter_1.OnEvent)('complaint.assigned_to_citizen', { async: true }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationListener.prototype, "handleComplaintAssignedToCitizen", null);
__decorate([
    (0, event_emitter_1.OnEvent)('complaint.status_updated', { async: true }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationListener.prototype, "handleComplaintStatusUpdated", null);
exports.NotificationListener = NotificationListener = NotificationListener_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [notification_manager_1.NotificationManager,
        prisma_service_1.PrismaService,
        config_1.ConfigService])
], NotificationListener);
//# sourceMappingURL=notification.listener.js.map