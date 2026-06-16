import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { Role, ComplaintStatus, SlaStatus } from '@prisma/client';

@Injectable()
export class PerformanceService {
  constructor(private prisma: PrismaService) {}

  async getOfficerMetrics() {
    const officers = await this.prisma.user.findMany({
      where: { role: Role.OFFICER, isActive: true },
      include: {
        handledComplaints: {
          select: { status: true, slaStatus: true, createdAt: true, updatedAt: true },
        },
      },
    });

    return officers.map((officer) => {
      const complaints = officer.handledComplaints;
      const assigned = complaints.length;
      const resolved = complaints.filter(
        (c) => c.status === ComplaintStatus.RESOLVED || c.status === ComplaintStatus.CLOSED,
      );
      
      let totalResolutionTimeMs = 0;
      resolved.forEach((c) => {
        totalResolutionTimeMs += c.updatedAt.getTime() - c.createdAt.getTime();
      });
      const avgResolutionTimeHours =
        resolved.length > 0 ? totalResolutionTimeMs / resolved.length / (1000 * 60 * 60) : 0;

      const breached = complaints.filter((c) => c.slaStatus === SlaStatus.BREACHED).length;
      const slaComplianceRate =
        assigned > 0 ? ((assigned - breached) / assigned) * 100 : 100;

      const overdue = complaints.filter(
        (c) =>
          c.slaStatus === SlaStatus.BREACHED &&
          c.status !== ComplaintStatus.RESOLVED &&
          c.status !== ComplaintStatus.CLOSED,
      ).length;

      return {
        officerId: officer.id,
        officerName: officer.fullName,
        assignedCount: assigned,
        resolvedCount: resolved.length,
        avgResolutionTimeHours: Math.round(avgResolutionTimeHours * 10) / 10,
        slaComplianceRate: Math.round(slaComplianceRate * 10) / 10,
        overdueCases: overdue,
      };
    });
  }

  async getDepartmentMetrics() {
    const departments = await this.prisma.department.findMany({
      include: {
        complaints: {
          select: { status: true, slaStatus: true, createdAt: true, updatedAt: true },
        },
        ComplaintRouting: {
          where: { requiresHumanReview: true },
          select: { id: true },
        },
      },
    });

    return departments.map((dept) => {
      const complaints = dept.complaints;
      const total = complaints.length;
      const open = complaints.filter(
        (c) => c.status !== ComplaintStatus.RESOLVED && c.status !== ComplaintStatus.CLOSED,
      );
      const closed = complaints.filter(
        (c) => c.status === ComplaintStatus.RESOLVED || c.status === ComplaintStatus.CLOSED,
      );

      const breached = complaints.filter((c) => c.slaStatus === SlaStatus.BREACHED).length;
      const slaComplianceRate = total > 0 ? ((total - breached) / total) * 100 : 100;

      let totalResolutionTimeMs = 0;
      closed.forEach((c) => {
        totalResolutionTimeMs += c.updatedAt.getTime() - c.createdAt.getTime();
      });
      const avgResolutionTimeHours =
        closed.length > 0 ? totalResolutionTimeMs / closed.length / (1000 * 60 * 60) : 0;

      const escalated = complaints.filter((c) => c.status === ComplaintStatus.ESCALATED).length;
      const escalationRate = total > 0 ? (escalated / total) * 100 : 0;

      const humanReviewRate = total > 0 ? (dept.ComplaintRouting.length / total) * 100 : 0;

      return {
        departmentId: dept.id,
        departmentName: dept.name,
        openCases: open.length,
        closedCases: closed.length,
        slaComplianceRate: Math.round(slaComplianceRate * 10) / 10,
        avgResolutionTimeHours: Math.round(avgResolutionTimeHours * 10) / 10,
        humanReviewRate: Math.round(humanReviewRate * 10) / 10,
        escalationRate: Math.round(escalationRate * 10) / 10,
      };
    });
  }
}
