import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { UpdateDepartmentSlaDto } from './dto/sla.dto';
import { SlaStatus, ComplaintStatus } from '@prisma/client';
import { NotificationService } from '../notification/notification.service';
import { OnEvent } from '@nestjs/event-emitter';

@Injectable()
export class SlaService {
  private readonly logger = new Logger(SlaService.name);

  constructor(
    private prisma: PrismaService,
    private notificationService: NotificationService,
  ) {}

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

  async updateConfig(departmentId: string, dto: UpdateDepartmentSlaDto) {
    return this.prisma.departmentSla.upsert({
      where: { departmentId },
      update: dto,
      create: {
        departmentId,
        ...dto,
      },
    });
  }

  @OnEvent('complaint.created')
  @OnEvent('complaint.assigned')
  async handleComplaintEvents(payload: { complaintId: string }) {
    await this.calculateComplaintSla(payload.complaintId);
  }

  async calculateComplaintSla(complaintId: string) {
    const complaint = await this.prisma.complaint.findUnique({
      where: { id: complaintId },
      include: { department: { include: { departmentSla: true } } },
    });

    if (!complaint || !complaint.departmentId) return;

    const sla = complaint.department?.departmentSla;
    const targetHours = sla?.targetHours ?? 72;
    const warningHours = sla?.warningHours ?? 48;

    const createdAt = new Date(complaint.createdAt);
    const now = new Date();
    const elapsedMs = now.getTime() - createdAt.getTime();
    const elapsedHours = elapsedMs / (1000 * 60 * 60);

    let status: SlaStatus = SlaStatus.ON_TRACK;
    if (elapsedHours >= targetHours) {
      status = SlaStatus.BREACHED;
    } else if (elapsedHours >= warningHours) {
      status = SlaStatus.WARNING;
    }

    const slaDeadline = new Date(createdAt.getTime() + targetHours * 60 * 60 * 1000);

    await this.prisma.complaint.update({
      where: { id: complaintId },
      data: {
        slaStatus: status,
        slaDeadline,
        slaBreachedAt: status === SlaStatus.BREACHED ? (complaint.slaBreachedAt ?? now) : null,
      },
    });

    if (status === SlaStatus.BREACHED && complaint.slaStatus !== SlaStatus.BREACHED) {
      await this.triggerEscalation(complaint);
    }

    return {
      status,
      elapsedHours,
      remainingHours: Math.max(0, targetHours - elapsedHours),
      deadline: slaDeadline,
    };
  }

  private async triggerEscalation(complaint: any) {
    this.logger.warn(`SLA BREACH: Complaint ${complaint.trackingNumber} has breached SLA.`);

    // 1. Notify Department Head
    if (complaint.department?.headId) {
      await this.notificationService.create(
        complaint.department.headId,
        'SLA BREACH ALERT',
        `Grievance ${complaint.trackingNumber} has exceeded the resolution target. Urgent action required.`,
      );
    }

    // 2. Mark as escalated in model
    await this.prisma.complaint.update({
      where: { id: complaint.id },
      data: { status: ComplaintStatus.ESCALATED },
    });

    // 3. Log escalation event
    await this.prisma.complaintTimeline.create({
      data: {
        complaintId: complaint.id,
        status: ComplaintStatus.ESCALATED,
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
            ComplaintStatus.RESOLVED,
            ComplaintStatus.CLOSED,
            ComplaintStatus.REJECTED,
          ],
        },
      },
    });

    for (const complaint of openComplaints) {
      await this.calculateComplaintSla(complaint.id);
    }
    this.logger.log(`SLA check completed for ${openComplaints.length} complaints.`);
  }
}
