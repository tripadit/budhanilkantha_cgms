import { PrismaService } from '../../common/services/prisma.service';
export declare class PerformanceService {
    private prisma;
    constructor(prisma: PrismaService);
    getOfficerMetrics(): Promise<{
        officerId: string;
        officerName: string;
        assignedCount: number;
        resolvedCount: number;
        avgResolutionTimeHours: number;
        slaComplianceRate: number;
        overdueCases: number;
    }[]>;
    getDepartmentMetrics(): Promise<{
        departmentId: string;
        departmentName: string;
        openCases: number;
        closedCases: number;
        slaComplianceRate: number;
        avgResolutionTimeHours: number;
        humanReviewRate: number;
        escalationRate: number;
    }[]>;
}
