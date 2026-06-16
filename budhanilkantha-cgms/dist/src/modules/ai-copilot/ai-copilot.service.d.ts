import { PrismaService } from '../../common/services/prisma.service';
import { ConfigService } from '@nestjs/config';
import { KnowledgeBaseService } from '../knowledge-base/knowledge-base.service';
export declare class AiCopilotService {
    private prisma;
    private configService;
    private kbService;
    private readonly logger;
    private readonly openai;
    private readonly model;
    constructor(prisma: PrismaService, configService: ConfigService, kbService: KnowledgeBaseService);
    getIntelligence(complaintId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        complaintId: string;
        executiveSummary: string;
        rootCause: string;
        suggestedNextAction: string;
        suggestedResolutionPath: string;
        requiredEvidenceChecklist: import("@prisma/client/runtime/library").JsonValue;
        estimatedComplexity: string;
    } | null>;
    generateIntelligence(complaintId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        complaintId: string;
        executiveSummary: string;
        rootCause: string;
        suggestedNextAction: string;
        suggestedResolutionPath: string;
        requiredEvidenceChecklist: import("@prisma/client/runtime/library").JsonValue;
        estimatedComplexity: string;
    }>;
    generateResolutionDraft(complaintId: string): Promise<any>;
    findSimilarComplaints(complaintId: string): Promise<{
        similarity: number;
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
    }[]>;
    copilotChat(complaintId: string, query: string, user?: any): Promise<{
        answer: string | null;
        sources: any[];
    }>;
    trackAnalytics(officerId: string, complaintId: string | null, action: string, timeSaved?: number, metadata?: any): Promise<{
        id: string;
        createdAt: Date;
        officerId: string;
        complaintId: string | null;
        action: string;
        timeSavedMinutes: number;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
}
