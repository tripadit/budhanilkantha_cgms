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
        departmentId: string | null;
        wardNumber: number | null;
        trackingNumber: string;
        title: string;
        status: import(".prisma/client").$Enums.ComplaintStatus;
        priority: import(".prisma/client").$Enums.Priority;
        category: string;
        location: string | null;
        latitude: number | null;
        longitude: number | null;
        citizenId: string;
        officerId: string | null;
    }>;
    findAll(query: any): Promise<({
        department: {
            id: string;
            name: string;
            description: string | null;
            headId: string | null;
            createdAt: Date;
            updatedAt: Date;
            code: string;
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
        departmentId: string | null;
        wardNumber: number | null;
        trackingNumber: string;
        title: string;
        status: import(".prisma/client").$Enums.ComplaintStatus;
        priority: import(".prisma/client").$Enums.Priority;
        category: string;
        location: string | null;
        latitude: number | null;
        longitude: number | null;
        citizenId: string;
        officerId: string | null;
    })[]>;
    getMyComplaints(req: any): Promise<({
        department: {
            id: string;
            name: string;
            description: string | null;
            headId: string | null;
            createdAt: Date;
            updatedAt: Date;
            code: string;
        } | null;
        officer: {
            fullName: string;
        } | null;
    } & {
        id: string;
        description: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string | null;
        wardNumber: number | null;
        trackingNumber: string;
        title: string;
        status: import(".prisma/client").$Enums.ComplaintStatus;
        priority: import(".prisma/client").$Enums.Priority;
        category: string;
        location: string | null;
        latitude: number | null;
        longitude: number | null;
        citizenId: string;
        officerId: string | null;
    })[]>;
    getMapData(query: any): Promise<{
        department: {
            name: string;
        } | null;
        id: string;
        trackingNumber: string;
        title: string;
        status: import(".prisma/client").$Enums.ComplaintStatus;
        priority: import(".prisma/client").$Enums.Priority;
        category: string;
        latitude: number | null;
        longitude: number | null;
    }[]>;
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
            description: string | null;
            headId: string | null;
            createdAt: Date;
            updatedAt: Date;
            code: string;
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
            comment: string | null;
            complaintId: string;
            rating: number;
        } | null;
        attachments: {
            id: string;
            createdAt: Date;
            complaintId: string;
            url: string;
            fileName: string;
            fileType: string;
        }[];
        citizen: {
            phoneNumber: string;
            fullName: string;
        };
        officer: {
            fullName: string;
        } | null;
        timeline: {
            id: string;
            createdAt: Date;
            status: import(".prisma/client").$Enums.ComplaintStatus;
            comment: string | null;
            complaintId: string;
            actorId: string | null;
        }[];
    } & {
        id: string;
        description: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string | null;
        wardNumber: number | null;
        trackingNumber: string;
        title: string;
        status: import(".prisma/client").$Enums.ComplaintStatus;
        priority: import(".prisma/client").$Enums.Priority;
        category: string;
        location: string | null;
        latitude: number | null;
        longitude: number | null;
        citizenId: string;
        officerId: string | null;
    }>;
    updateStatus(req: any, id: string, updateStatusDto: UpdateComplaintStatusDto): Promise<{
        id: string;
        description: string;
        createdAt: Date;
        updatedAt: Date;
        departmentId: string | null;
        wardNumber: number | null;
        trackingNumber: string;
        title: string;
        status: import(".prisma/client").$Enums.ComplaintStatus;
        priority: import(".prisma/client").$Enums.Priority;
        category: string;
        location: string | null;
        latitude: number | null;
        longitude: number | null;
        citizenId: string;
        officerId: string | null;
    }>;
}
