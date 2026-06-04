import { PrismaService } from '../../common/services/prisma.service';
import { Role } from '@prisma/client';
import { CreateComplaintDto, UpdateComplaintStatusDto } from './dto/complaint.dto';
import { NotificationService } from '../notification/notification.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
export declare class ComplaintService {
    private prisma;
    private notificationService;
    private eventEmitter;
    constructor(prisma: PrismaService, notificationService: NotificationService, eventEmitter: EventEmitter2);
    create(citizenId: string, dto: CreateComplaintDto, files?: any[]): Promise<{
        id: string;
        description: string;
        createdAt: Date;
        updatedAt: Date;
        wardNumber: number | null;
        departmentId: string | null;
        title: string;
        status: import(".prisma/client").$Enums.ComplaintStatus;
        trackingNumber: string;
        priority: import(".prisma/client").$Enums.Priority;
        citizenId: string;
        officerId: string | null;
        category: string;
        location: string | null;
    }>;
    findAll(filters: any): Promise<({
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
        status: import(".prisma/client").$Enums.ComplaintStatus;
        trackingNumber: string;
        priority: import(".prisma/client").$Enums.Priority;
        citizenId: string;
        officerId: string | null;
        category: string;
        location: string | null;
    })[]>;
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
            complaintId: string;
            status: string;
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
            complaintId: string;
            status: import(".prisma/client").$Enums.ComplaintStatus;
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
        status: import(".prisma/client").$Enums.ComplaintStatus;
        trackingNumber: string;
        priority: import(".prisma/client").$Enums.Priority;
        citizenId: string;
        officerId: string | null;
        category: string;
        location: string | null;
    }>;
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
    updateStatus(id: string, actorId: string, actorRole: Role, dto: UpdateComplaintStatusDto): Promise<{
        id: string;
        description: string;
        createdAt: Date;
        updatedAt: Date;
        wardNumber: number | null;
        departmentId: string | null;
        title: string;
        status: import(".prisma/client").$Enums.ComplaintStatus;
        trackingNumber: string;
        priority: import(".prisma/client").$Enums.Priority;
        citizenId: string;
        officerId: string | null;
        category: string;
        location: string | null;
    }>;
    getCitizenComplaints(citizenId: string): Promise<({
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
        status: import(".prisma/client").$Enums.ComplaintStatus;
        trackingNumber: string;
        priority: import(".prisma/client").$Enums.Priority;
        citizenId: string;
        officerId: string | null;
        category: string;
        location: string | null;
    })[]>;
}
