import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { OfficerAssignmentService } from './officer-assignment.service';
import {
  RoutingQueueQueryDto,
  ApproveRoutingDto,
  ReassignRoutingDto,
} from './dto/admin-routing.dto';
import { RoutingStatus, ComplaintStatus } from '@prisma/client';

@Injectable()
export class AdminRoutingService {
  constructor(
    private prisma: PrismaService,
    private officerAssignmentService: OfficerAssignmentService,
  ) {}

  async getRoutingQueue(query: RoutingQueueQueryDto) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const {
      status,
      urgency,
      departmentId,
      complaintId,
      minConfidence,
      maxConfidence,
    } = query;
    const skip = (page - 1) * limit;

    const where: any = {
      isCurrent: true,
    };

    if (status) where.status = status;
    if (urgency) where.aiUrgency = urgency;
    if (departmentId) where.targetDepartmentId = departmentId;
    if (complaintId) where.complaintId = complaintId;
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

  async getRoutingHistory(complaintId: string) {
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

  async getAiInsights(complaintId: string) {
    const aiVersion = await this.prisma.complaintRouting.findFirst({
      where: {
        complaintId,
        status: { in: [RoutingStatus.AI_ASSIGNED, RoutingStatus.FAILED_AI] },
      },
      orderBy: { version: 'asc' },
    });

    if (!aiVersion)
      throw new NotFoundException('Authoritative AI routing version not found');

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

  async approveRouting(
    complaintId: string,
    actorId: string,
    dto: ApproveRoutingDto,
  ) {
    const current = await this.prisma.complaintRouting.findFirst({
      where: { complaintId, isCurrent: true },
    });

    if (!current) throw new NotFoundException('Current routing not found');
    if (current.status !== RoutingStatus.AI_ASSIGNED) {
      throw new BadRequestException(
        `Approval is only permitted for status AI_ASSIGNED. Current status: ${current.status}`,
      );
    }

    return this.prisma.$transaction(async (tx) => {
      // 1. Mark current as historical (Production Concurrency Protection)
      const updateResult = await tx.complaintRouting.updateMany({
        where: { id: current.id, isCurrent: true },
        data: { isCurrent: false },
      });

      if (updateResult.count === 0) {
        throw new ConflictException(
          'Routing state was modified by another administrator',
        );
      }

      // 2. Create new version
      return tx.complaintRouting.create({
        data: {
          complaintId,
          version: current.version + 1,
          isCurrent: true,
          status: RoutingStatus.ADMIN_APPROVED,
          actorId, // Canonical audit field #1
          comment: dto.comment,
          aiDepartmentId: current.aiDepartmentId,
          aiDepartmentNameSnapshot: current.aiDepartmentNameSnapshot,
          aiConfidence: current.aiConfidence,
          systemConfidence: current.systemConfidence,
          finalConfidence: current.finalConfidence,
          aiUrgency: current.aiUrgency,
          aiReasoning: current.aiReasoning as any,
          aiAlternatives: current.aiAlternatives as any,
          aiModel: current.aiModel,
          aiPromptVersion: current.aiPromptVersion,
          targetDepartmentId: current.targetDepartmentId,
          targetOfficerId: current.targetOfficerId,
        },
      });
    });
  }

  async reassignRouting(
    complaintId: string,
    actorId: string,
    dto: ReassignRoutingDto,
  ) {
    const current = await this.prisma.complaintRouting.findFirst({
      where: { complaintId, isCurrent: true },
    });

    if (!current) throw new NotFoundException('Current routing not found');

    if (
      current.status === RoutingStatus.ADMIN_REASSIGNED ||
      current.status === RoutingStatus.ADMIN_APPROVED
    ) {
      throw new BadRequestException(
        `Cannot reassign once routing is in status ${current.status}`,
      );
    }

    const targetDept = await this.prisma.department.findUnique({
      where: { id: dto.targetDepartmentId },
    });
    if (!targetDept)
      throw new NotFoundException(
        `Target department ${dto.targetDepartmentId} not found`,
      );

    let targetOfficerId: string | undefined = dto.targetOfficerId;
    if (targetOfficerId) {
      const officer = await this.prisma.user.findFirst({
        where: {
          id: targetOfficerId,
          departmentId: dto.targetDepartmentId,
          role: 'OFFICER',
        },
      });
      if (!officer)
        throw new BadRequestException(
          `Officer ${targetOfficerId} does not belong to department ${dto.targetDepartmentId}`,
        );
    } else {
      const result =
        await this.officerAssignmentService.findLeastWorkloadOfficer(
          dto.targetDepartmentId,
        );
      targetOfficerId = result ?? undefined;
    }

    return this.prisma.$transaction(async (tx) => {
      // 1. Mark current as historical (Production Concurrency Protection)
      const updateResult = await tx.complaintRouting.updateMany({
        where: { id: current.id, isCurrent: true },
        data: { isCurrent: false },
      });

      if (updateResult.count === 0) {
        throw new ConflictException(
          'Routing state was modified by another administrator',
        );
      }

      // 2. Create new version
      const newRouting = await tx.complaintRouting.create({
        data: {
          complaintId,
          version: current.version + 1,
          isCurrent: true,
          status: RoutingStatus.ADMIN_REASSIGNED,
          actorId, // Canonical audit field #1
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

      // 3. Update Complaint
      await tx.complaint.update({
        where: { id: complaintId },
        data: {
          departmentId: dto.targetDepartmentId,
          officerId: targetOfficerId,
          status: ComplaintStatus.ASSIGNED,
        },
      });

      // 4. Update Officer metadata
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
          in: [RoutingStatus.ADMIN_APPROVED, RoutingStatus.ADMIN_REASSIGNED],
        },
      },
      select: { status: true, finalConfidence: true },
    });

    const totalReviewed = reviewedPopulation.length;

    // Requirement #1: Handling zero reviewed count to prevent NaN/Infinity
    if (totalReviewed === 0) {
      const confidenceAggZero = await this.prisma.complaintRouting.aggregate({
        where: { status: { not: RoutingStatus.PENDING_AI } },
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

    const approvedCount = reviewedPopulation.filter(
      (r) => r.status === RoutingStatus.ADMIN_APPROVED,
    ).length;
    const reassignedCount = reviewedPopulation.filter(
      (r) => r.status === RoutingStatus.ADMIN_REASSIGNED,
    ).length;

    const aiAccuracy = (approvedCount / totalReviewed) * 100;
    const overrideRate = (reassignedCount / totalReviewed) * 100;

    const confidenceAgg = await this.prisma.complaintRouting.aggregate({
      where: { status: { not: RoutingStatus.PENDING_AI } },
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

  private async getRoutingVolumeByStatus() {
    const counts = await Promise.all([
      this.prisma.complaintRouting.count({
        where: { isCurrent: true, status: RoutingStatus.AI_ASSIGNED },
      }),
      this.prisma.complaintRouting.count({
        where: { isCurrent: true, status: RoutingStatus.ADMIN_APPROVED },
      }),
      this.prisma.complaintRouting.count({
        where: { isCurrent: true, status: RoutingStatus.ADMIN_REASSIGNED },
      }),
      this.prisma.complaintRouting.count({
        where: { isCurrent: true, status: RoutingStatus.FAILED_AI },
      }),
    ]);

    return {
      AI_ASSIGNED: counts[0],
      ADMIN_APPROVED: counts[1],
      ADMIN_REASSIGNED: counts[2],
      FAILED_AI: counts[3],
    };
  }
}
