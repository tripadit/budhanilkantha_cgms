import { PrismaService } from '../../common/services/prisma.service';
export declare class OfficerAssignmentService {
    private prisma;
    constructor(prisma: PrismaService);
    findLeastWorkloadOfficer(departmentId: string): Promise<string | null>;
}
