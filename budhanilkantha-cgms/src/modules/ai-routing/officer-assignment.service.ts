import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';

@Injectable()
export class OfficerAssignmentService {
  constructor(private prisma: PrismaService) {}

  async findLeastWorkloadOfficer(departmentId: string): Promise<string | null> {
    // 1. Find all officers in the department
    const officers = await this.prisma.user.findMany({
      where: {
        departmentId,
        role: 'OFFICER',
      },
      select: {
        id: true,
        lastAssignedAt: true,
        _count: {
          select: {
            handledComplaints: {
              where: {
                status: { in: ['ASSIGNED', 'IN_PROGRESS'] },
              },
            },
          },
        },
      },
    });

    if (officers.length === 0) return null;

    // 2. Sort by:
    // a) Least active workload (handledComplaints count)
    // b) Tie breaker: Oldest lastAssignedAt
    const sortedOfficers = officers.sort((a, b) => {
      if (a._count.handledComplaints !== b._count.handledComplaints) {
        return a._count.handledComplaints - b._count.handledComplaints;
      }

      const timeA = a.lastAssignedAt?.getTime() || 0;
      const timeB = b.lastAssignedAt?.getTime() || 0;
      return timeA - timeB;
    });

    return sortedOfficers[0].id;
  }
}
