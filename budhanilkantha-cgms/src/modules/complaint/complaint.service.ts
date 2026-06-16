import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { ComplaintStatus, Role, Priority, RoutingStatus } from '@prisma/client';
import {
  CreateComplaintDto,
  UpdateComplaintStatusDto,
  AddEvidenceDto,
} from './dto/complaint.dto';
import { v4 as uuidv4 } from 'uuid';
import * as crypto from 'crypto';
import { NotificationService } from '../notification/notification.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class ComplaintService {
  constructor(
    private prisma: PrismaService,
    private notificationService: NotificationService,
    private eventEmitter: EventEmitter2,
  ) {}

  async create(citizenId: string, dto: CreateComplaintDto, files: any[] = []) {
    const trackingNumber = `BNK-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const publicToken = crypto.randomBytes(16).toString('hex');

    // Debug log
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
          priority: dto.priority || Priority.MEDIUM,
          trackingNumber,
          publicToken,
          citizenId,
          status: ComplaintStatus.SUBMITTED,
        },
      });

      // Initialize Routing Ledger (PENDING_AI)
      await tx.complaintRouting.create({
        data: {
          complaintId: complaint.id,
          version: 1,
          isCurrent: true,
          status: RoutingStatus.PENDING_AI,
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

      await this.notificationService.create(
        citizenId,
        'Complaint Submitted',
        `Your grievance (ID: ${trackingNumber}) has been successfully submitted. Track it here: /track/${publicToken}`,
      );

      // Trigger events
      this.eventEmitter.emit('complaint.created', {
        complaintId: complaint.id,
      });

      return complaint;
    });
  }

  async findAll(user: { id: string; role: Role; departmentId?: string }, filters: any) {
    const where: any = {};
    
    // RBAC enforcement
    if (user.role === Role.DEPARTMENT_HEAD) {
      if (!user.departmentId) throw new BadRequestException('Department head has no department assigned');
      where.departmentId = user.departmentId;
    } else if (user.role === Role.OFFICER) {
      where.officerId = user.id;
    }

    // Additional filters
    if (filters.status) where.status = filters.status;
    if (filters.priority) where.priority = filters.priority;
    if (filters.departmentId && user.role === Role.ADMIN) where.departmentId = filters.departmentId;
    if (filters.officerId && (user.role === Role.ADMIN || user.role === Role.DEPARTMENT_HEAD)) where.officerId = filters.officerId;
    if (filters.wardNumber) where.wardNumber = parseInt(filters.wardNumber);
    if (filters.category) where.category = filters.category;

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

  async findOne(id: string) {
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
    if (!complaint) throw new NotFoundException('Complaint not found');
    return complaint;
  }

  async findByToken(token: string) {
    const complaint = await this.prisma.complaint.findUnique({
      where: { publicToken: token },
      include: {
        department: true,
        officer: { select: { fullName: true } },
        timeline: { orderBy: { createdAt: 'desc' } },
        evidence: true,
      }
    });
    if (!complaint) throw new NotFoundException('Invalid tracking token');
    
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
      status: statusCounts.reduce(
        (acc, curr) => ({ ...acc, [curr.status]: curr._count }),
        {},
      ),
      priority: priorityCounts.reduce(
        (acc, curr) => ({ ...acc, [curr.priority]: curr._count }),
        {},
      ),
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

  async getOfficerDashboardStats(userId: string, role: Role, departmentId?: string) {
    const where: any = {};
    if (role === Role.OFFICER) {
      where.officerId = userId;
    } else if (role === Role.DEPARTMENT_HEAD) {
      where.departmentId = departmentId;
    }

    const totalAssigned = await this.prisma.complaint.count({ where });
    const resolvedThisMonth = await this.prisma.complaint.count({
      where: {
        ...where,
        status: ComplaintStatus.RESOLVED,
        updatedAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
      }
    });

    const pendingReview = await this.prisma.complaint.count({
      where: { ...where, status: ComplaintStatus.SUBMITTED }
    });

    const inProgress = await this.prisma.complaint.count({
      where: { ...where, status: ComplaintStatus.IN_PROGRESS }
    });

    const overdue = await this.prisma.complaint.count({
      where: {
        ...where,
        status: { notIn: [ComplaintStatus.RESOLVED, ComplaintStatus.CLOSED, ComplaintStatus.REJECTED] },
        // Simple logic for overdue: older than 3 days for demo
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

  async addEvidence(complaintId: string, officerId: string, dto: AddEvidenceDto, files: any[]) {
    const complaint = await this.prisma.complaint.findUnique({ where: { id: complaintId } });
    if (!complaint) throw new NotFoundException('Complaint not found');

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

  async verifyResolution(id: string, citizenId: string, status: 'ACCEPTED' | 'REJECTED', comment?: string) {
    const complaint = await this.prisma.complaint.findFirst({ where: { id, citizenId } });
    if (!complaint) throw new NotFoundException('Complaint not found');

    const newStatus = status === 'ACCEPTED' ? ComplaintStatus.CLOSED : ComplaintStatus.REOPENED;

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

  async submitFeedback(id: string, citizenId: string, rating: number, comment?: string) {
    const complaint = await this.prisma.complaint.findFirst({ where: { id, citizenId } });
    if (!complaint) throw new NotFoundException('Complaint not found');

    return this.prisma.feedback.create({
      data: {
        complaintId: id,
        rating,
        comment
      }
    });
  }

  async updateStatus(
    id: string,
    actorId: string,
    actorRole: Role,
    dto: UpdateComplaintStatusDto,
  ) {
    const complaint = await this.prisma.complaint.findUnique({ where: { id } });
    if (!complaint) throw new NotFoundException('Complaint not found');
    const newStatus = (dto.status as ComplaintStatus) || complaint.status;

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
        await this.notificationService.create(
          complaint.citizenId,
          `Status Update: ${newStatus}`,
          `Your complaint (ID: ${complaint.trackingNumber}) is now ${newStatus.toLowerCase()}.`,
        );
        // Notify citizen of status update
        this.eventEmitter.emit('complaint.status_updated', { complaintId: id });
      }

      if (dto.officerId && dto.officerId !== complaint.officerId) {
        await this.notificationService.create(
          dto.officerId,
          'New Task Assigned',
          `You have been assigned a new grievance (ID: ${complaint.trackingNumber}).`,
        );
        // Notify officer of assignment
        this.eventEmitter.emit('complaint.assigned', {
          complaintId: id,
          officerId: dto.officerId,
        });

        // Notify citizen that an officer has been assigned
        this.eventEmitter.emit('complaint.assigned_to_citizen', {
          complaintId: id,
        });
      }

      return updatedComplaint;
    });
  }

  async getCitizenComplaints(citizenId: string) {
    return this.prisma.complaint.findMany({
      where: { citizenId },
      include: { officer: { select: { fullName: true } }, department: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getMapData(filters: any) {
    const where: any = {
      latitude: { not: null },
      longitude: { not: null },
    };

    if (filters.status) where.status = filters.status;
    if (filters.category) where.category = filters.category;
    if (filters.departmentId) where.departmentId = filters.departmentId;
    if (filters.wardNumber) where.wardNumber = parseInt(filters.wardNumber);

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
}
