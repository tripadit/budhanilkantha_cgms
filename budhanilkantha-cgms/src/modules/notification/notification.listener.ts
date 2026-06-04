import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { NotificationManager } from './notification.manager';
import { WhatsAppTemplates } from './templates/whatsapp.templates';
import { PrismaService } from '../../common/services/prisma.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class NotificationListener {
  private readonly logger = new Logger(NotificationListener.name);

  constructor(
    private notificationManager: NotificationManager,
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {}

  @OnEvent('complaint.created', { async: true })
  async handleComplaintCreated(payload: { complaintId: string }) {
    this.logger.log(
      `Handling complaint.created event for complaint ${payload.complaintId}`,
    );

    const complaint = await this.prisma.complaint.findUnique({
      where: { id: payload.complaintId },
      include: { citizen: true, department: true },
    });

    if (!complaint) return;

    // Find officers/admins with a phone number
    const officersToNotify = await this.prisma.user.findMany({
      where: {
        OR: [
          { role: 'SUPER_ADMIN' },
          { departmentId: complaint.departmentId, role: 'OFFICER' },
        ],
      },
    });

    const templateName =
      this.configService.get<string>('WHATSAPP_TEMPLATE_ASSIGNED') ||
      'complaint_assigned';

    for (const officer of officersToNotify) {
      if (officer.phoneNumber) {
        const whatsappPayload = WhatsAppTemplates.complaintAssigned(
          templateName,
          officer.phoneNumber,
          {
            officerName: officer.fullName,
            category: complaint.category,
            complaintId: complaint.trackingNumber,
            priority: complaint.priority,
            link: `${process.env.DASHBOARD_URL || 'http://localhost:3000'}/officer/tickets`,
          },
        );

        await this.notificationManager.send(
          'WHATSAPP',
          { phone: officer.phoneNumber, type: 'OFFICER' },
          { type: 'NEW_COMPLAINT_FILED', complaintId: complaint.id },
          whatsappPayload,
        );
      }
    }
  }

  @OnEvent('complaint.assigned', { async: true })
  async handleComplaintAssigned(payload: {
    complaintId: string;
    officerId: string;
  }) {
    this.logger.log(
      `Handling complaint.assigned event for complaint ${payload.complaintId}`,
    );

    const complaint = await this.prisma.complaint.findUnique({
      where: { id: payload.complaintId },
      include: {
        officer: true,
        department: true,
      },
    });

    if (!complaint || !complaint.officer?.phoneNumber) {
      this.logger.warn(
        `Complaint ${payload.complaintId} or officer not found, or officer has no phone number.`,
      );
      return;
    }

    const templateName =
      this.configService.get<string>('WHATSAPP_TEMPLATE_ASSIGNED') ||
      'complaint_assigned';

    const whatsappPayload = WhatsAppTemplates.complaintAssigned(
      templateName,
      complaint.officer.phoneNumber,
      {
        officerName: complaint.officer.fullName,
        category: complaint.category,
        complaintId: complaint.trackingNumber,
        priority: complaint.priority,
        link: `${process.env.DASHBOARD_URL || 'http://localhost:3000'}/officer/tickets`,
      },
    );

    await this.notificationManager.send(
      'WHATSAPP',
      { phone: complaint.officer.phoneNumber, type: 'OFFICER' },
      { type: 'COMPLAINT_ASSIGNED_TO_OFFICER', complaintId: complaint.id },
      whatsappPayload,
    );
  }

  @OnEvent('complaint.assigned_to_citizen', { async: true })
  async handleComplaintAssignedToCitizen(payload: { complaintId: string }) {
    this.logger.log(
      `Handling complaint.assigned_to_citizen event for complaint ${payload.complaintId}`,
    );

    const complaint = await this.prisma.complaint.findUnique({
      where: { id: payload.complaintId },
      include: { citizen: true, officer: true },
    });

    if (!complaint || !complaint.citizen.phoneNumber || !complaint.officer)
      return;

    const templateName =
      this.configService.get<string>('WHATSAPP_TEMPLATE_STATUS') ||
      'complaint_status_update';

    const whatsappPayload = WhatsAppTemplates.statusUpdate(
      templateName,
      complaint.citizen.phoneNumber,
      {
        complaintId: complaint.trackingNumber,
        status: `ASSIGNED to ${complaint.officer.fullName}`,
        updatedAt: complaint.updatedAt.toLocaleString(),
      },
    );

    await this.notificationManager.send(
      'WHATSAPP',
      { phone: complaint.citizen.phoneNumber, type: 'CITIZEN' },
      { type: 'OFFICER_ASSIGNED_NOTIFICATION', complaintId: complaint.id },
      whatsappPayload,
    );
  }

  @OnEvent('complaint.status_updated', { async: true })
  async handleComplaintStatusUpdated(payload: { complaintId: string }) {
    this.logger.log(
      `Handling complaint.status_updated event for complaint ${payload.complaintId}`,
    );

    const complaint = await this.prisma.complaint.findUnique({
      where: { id: payload.complaintId },
      include: { citizen: true },
    });

    if (!complaint || !complaint.citizen.phoneNumber) {
      this.logger.warn(
        `Complaint ${payload.complaintId} or citizen not found, or citizen has no phone number.`,
      );
      return;
    }

    const templateName =
      this.configService.get<string>('WHATSAPP_TEMPLATE_STATUS') ||
      'complaint_status_update';

    const whatsappPayload = WhatsAppTemplates.statusUpdate(
      templateName,
      complaint.citizen.phoneNumber,
      {
        complaintId: complaint.trackingNumber,
        status: complaint.status,
        updatedAt: complaint.updatedAt.toLocaleString(),
      },
    );

    await this.notificationManager.send(
      'WHATSAPP',
      { phone: complaint.citizen.phoneNumber, type: 'CITIZEN' },
      { type: 'STATUS_UPDATED', complaintId: complaint.id },
      whatsappPayload,
    );
  }
}
