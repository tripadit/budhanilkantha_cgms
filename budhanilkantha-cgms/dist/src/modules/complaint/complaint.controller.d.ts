import { ComplaintService } from './complaint.service';
import { UpdateComplaintStatusDto } from './dto/complaint.dto';
export declare class ComplaintController {
    private readonly complaintService;
    constructor(complaintService: ComplaintService);
    create(req: any, body: any, files: any[]): Promise<{
        id: string;
        description: string;
        createdAt: Date;
        updatedAt: Date;
        wardNumber: number | null;
        departmentId: string | null;
        title: string;
        trackingNumber: string;
        status: import(".prisma/client").$Enums.ComplaintStatus;
        priority: import(".prisma/client").$Enums.Priority;
        citizenId: string;
        officerId: string | null;
        category: string;
        location: string | null;
    }>;
    findAll(query: any): Promise<({
        department: {
            id: string;
            name: string;
            code: string;
            description: string | null;
            headId: string | null;
            createdAt: Date;
            updatedAt: Date;
        } | null;
        citizen: {
            phoneNumber: string;
            fullName: string;
        };
        officer: {
            fullName: string;
        } | null;
    } & {
        id: string;
        description: string;
        createdAt: Date;
        updatedAt: Date;
        wardNumber: number | null;
        departmentId: string | null;
        title: string;
        trackingNumber: string;
        status: import(".prisma/client").$Enums.ComplaintStatus;
        priority: import(".prisma/client").$Enums.Priority;
        citizenId: string;
        officerId: string | null;
        category: string;
        location: string | null;
    })[]>;
    getMyComplaints(req: any): Promise<({
        department: {
            id: string;
            name: string;
            code: string;
            description: string | null;
            headId: string | null;
            createdAt: Date;
            updatedAt: Date;
        } | null;
        officer: {
            fullName: string;
        } | null;
    } & {
        id: string;
        description: string;
        createdAt: Date;
        updatedAt: Date;
        wardNumber: number | null;
        departmentId: string | null;
        title: string;
        trackingNumber: string;
        status: import(".prisma/client").$Enums.ComplaintStatus;
        priority: import(".prisma/client").$Enums.Priority;
        citizenId: string;
        officerId: string | null;
        category: string;
        location: string | null;
    })[]>;
    getStats(): Promise<{
        total: number;
        status: {};
        priority: {};
        categories: {
            name: string;
            value: number;
        }[];
        wards: {
            name: string;
            value: number;
        }[];
        satisfactionScore: number;
        totalFeedback: number;
    }>;
    findOne(id: string): Promise<{
        department: {
            id: string;
            name: string;
            code: string;
            description: string | null;
            headId: string | null;
            createdAt: Date;
            updatedAt: Date;
        } | null;
        tickets: {
            id: string;
            description: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            complaintId: string;
            assignedToId: string;
        }[];
        feedback: {
            id: string;
            createdAt: Date;
            complaintId: string;
            comment: string | null;
            rating: number;
        } | null;
        citizen: {
            phoneNumber: string;
            fullName: string;
        };
        officer: {
            fullName: string;
        } | null;
        attachments: {
            id: string;
            createdAt: Date;
            complaintId: string;
            url: string;
            fileName: string;
            fileType: string;
        }[];
        timeline: {
            id: string;
            createdAt: Date;
            status: import(".prisma/client").$Enums.ComplaintStatus;
            complaintId: string;
            comment: string | null;
            actorId: string | null;
        }[];
    } & {
        id: string;
        description: string;
        createdAt: Date;
        updatedAt: Date;
        wardNumber: number | null;
        departmentId: string | null;
        title: string;
        trackingNumber: string;
        status: import(".prisma/client").$Enums.ComplaintStatus;
        priority: import(".prisma/client").$Enums.Priority;
        citizenId: string;
        officerId: string | null;
        category: string;
        location: string | null;
    }>;
    updateStatus(req: any, id: string, updateStatusDto: UpdateComplaintStatusDto): Promise<{
        id: string;
        description: string;
        createdAt: Date;
        updatedAt: Date;
        wardNumber: number | null;
        departmentId: string | null;
        title: string;
        trackingNumber: string;
        status: import(".prisma/client").$Enums.ComplaintStatus;
        priority: import(".prisma/client").$Enums.Priority;
        citizenId: string;
        officerId: string | null;
        category: string;
        location: string | null;
    }>;
}
