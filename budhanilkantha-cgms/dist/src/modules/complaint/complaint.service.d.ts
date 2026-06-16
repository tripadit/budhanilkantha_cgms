import { PrismaService } from '../../common/services/prisma.service';
import { Role } from '@prisma/client';
import { CreateComplaintDto, UpdateComplaintStatusDto, AddEvidenceDto } from './dto/complaint.dto';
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
        departmentId: string | null;
        wardNumber: number | null;
        trackingNumber: string;
        title: string;
        status: import(".prisma/client").$Enums.ComplaintStatus;
        priority: import(".prisma/client").$Enums.Priority;
        category: string;
        location: string | null;
        slaDeadline: Date | null;
        slaStatus: import(".prisma/client").$Enums.SlaStatus;
        slaBreachedAt: Date | null;
        publicToken: string | null;
        verificationStatus: string | null;
        verifiedAt: Date | null;
        latitude: number | null;
        longitude: number | null;
        citizenId: string;
        officerId: string | null;
    }>;
    findAll(user: {
        id: string;
        role: Role;
        departmentId?: string;
    }, filters: any): Promise<({
        department: {
            id: string;
            name: string;
            description: string | null;
            headId: string | null;
            phone: string | null;
            email: string | null;
            officeHours: string | null;
            emergencyContact: string | null;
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
        slaDeadline: Date | null;
        slaStatus: import(".prisma/client").$Enums.SlaStatus;
        slaBreachedAt: Date | null;
        publicToken: string | null;
        verificationStatus: string | null;
        verifiedAt: Date | null;
        latitude: number | null;
        longitude: number | null;
        citizenId: string;
        officerId: string | null;
    })[]>;
    findOne(id: string): Promise<{
        department: {
            id: string;
            name: string;
            description: string | null;
            headId: string | null;
            phone: string | null;
            email: string | null;
            officeHours: string | null;
            emergencyContact: string | null;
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
        evidence: ({
            uploadedBy: {
                fullName: string;
            };
        } & {
            id: string;
            createdAt: Date;
            complaintId: string;
            caption: string | null;
            url: string;
            fileName: string;
            fileType: string;
            uploadedById: string;
        })[];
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
        routingHistory: ({
            targetDepartment: {
                id: string;
                name: string;
                description: string | null;
                headId: string | null;
                phone: string | null;
                email: string | null;
                officeHours: string | null;
                emergencyContact: string | null;
                createdAt: Date;
                updatedAt: Date;
                code: string;
            } | null;
            targetOfficer: {
                id: string;
                email: string | null;
                createdAt: Date;
                updatedAt: Date;
                departmentId: string | null;
                phoneNumber: string;
                fullName: string;
                role: import(".prisma/client").$Enums.Role;
                password: string | null;
                wardNumber: number | null;
                isActive: boolean;
                lastAssignedAt: Date | null;
            } | null;
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.RoutingStatus;
            targetDepartmentId: string | null;
            version: number;
            isCurrent: boolean;
            aiDepartmentId: string | null;
            aiDepartmentNameSnapshot: string | null;
            aiConfidence: number | null;
            systemConfidence: number | null;
            finalConfidence: number | null;
            aiUrgency: import(".prisma/client").$Enums.UrgencyLevel | null;
            aiReasoning: import("@prisma/client/runtime/library").JsonValue | null;
            aiAlternatives: import("@prisma/client/runtime/library").JsonValue | null;
            keywordsDetected: import("@prisma/client/runtime/library").JsonValue | null;
            departmentMatchReason: string | null;
            urgencyReason: string | null;
            requiresHumanReview: boolean;
            complaintPattern: string | null;
            ruleDepartmentCode: string | null;
            ruleScore: number | null;
            ruleMatchedKeywords: import("@prisma/client/runtime/library").JsonValue | null;
            consensusReason: string | null;
            conflictFlag: boolean;
            contextualRuleId: string | null;
            processingTimeMs: number | null;
            aiModel: string | null;
            aiPromptVersion: string | null;
            aiRawRequest: import("@prisma/client/runtime/library").JsonValue | null;
            aiRawResponse: import("@prisma/client/runtime/library").JsonValue | null;
            aiStartedAt: Date | null;
            aiCompletedAt: Date | null;
            comment: string | null;
            complaintId: string;
            targetOfficerId: string | null;
            actorId: string | null;
        })[];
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
        slaDeadline: Date | null;
        slaStatus: import(".prisma/client").$Enums.SlaStatus;
        slaBreachedAt: Date | null;
        publicToken: string | null;
        verificationStatus: string | null;
        verifiedAt: Date | null;
        latitude: number | null;
        longitude: number | null;
        citizenId: string;
        officerId: string | null;
    }>;
    findByToken(token: string): Promise<{
        id: string;
        trackingNumber: string;
        title: string;
        description: string;
        status: import(".prisma/client").$Enums.ComplaintStatus;
        createdAt: Date;
        category: string;
        department: string | undefined;
        officer: string | undefined;
        timeline: {
            id: string;
            createdAt: Date;
            status: import(".prisma/client").$Enums.ComplaintStatus;
            comment: string | null;
            complaintId: string;
            actorId: string | null;
        }[];
        evidence: {
            id: string;
            createdAt: Date;
            complaintId: string;
            caption: string | null;
            url: string;
            fileName: string;
            fileType: string;
            uploadedById: string;
        }[];
        slaDeadline: Date | null;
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
    getOfficerDashboardStats(userId: string, role: Role, departmentId?: string): Promise<{
        totalAssigned: number;
        resolvedThisMonth: number;
        pendingReview: number;
        inProgress: number;
        overdue: number;
    }>;
    addEvidence(complaintId: string, officerId: string, dto: AddEvidenceDto, files: any[]): Promise<import(".prisma/client").Prisma.BatchPayload>;
    verifyResolution(id: string, citizenId: string, status: 'ACCEPTED' | 'REJECTED', comment?: string): Promise<{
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
        slaDeadline: Date | null;
        slaStatus: import(".prisma/client").$Enums.SlaStatus;
        slaBreachedAt: Date | null;
        publicToken: string | null;
        verificationStatus: string | null;
        verifiedAt: Date | null;
        latitude: number | null;
        longitude: number | null;
        citizenId: string;
        officerId: string | null;
    }>;
    submitFeedback(id: string, citizenId: string, rating: number, comment?: string): Promise<{
        id: string;
        createdAt: Date;
        comment: string | null;
        complaintId: string;
        rating: number;
    }>;
    updateStatus(id: string, actorId: string, actorRole: Role, dto: UpdateComplaintStatusDto): Promise<{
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
        slaDeadline: Date | null;
        slaStatus: import(".prisma/client").$Enums.SlaStatus;
        slaBreachedAt: Date | null;
        publicToken: string | null;
        verificationStatus: string | null;
        verifiedAt: Date | null;
        latitude: number | null;
        longitude: number | null;
        citizenId: string;
        officerId: string | null;
    }>;
    getCitizenComplaints(citizenId: string): Promise<({
        department: {
            id: string;
            name: string;
            description: string | null;
            headId: string | null;
            phone: string | null;
            email: string | null;
            officeHours: string | null;
            emergencyContact: string | null;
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
        slaDeadline: Date | null;
        slaStatus: import(".prisma/client").$Enums.SlaStatus;
        slaBreachedAt: Date | null;
        publicToken: string | null;
        verificationStatus: string | null;
        verifiedAt: Date | null;
        latitude: number | null;
        longitude: number | null;
        citizenId: string;
        officerId: string | null;
    })[]>;
    getMapData(filters: any): Promise<{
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
}
