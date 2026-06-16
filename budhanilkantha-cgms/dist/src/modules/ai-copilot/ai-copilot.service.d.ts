import { PrismaService } from '../../common/services/prisma.service';
import { ConfigService } from '@nestjs/config';
export declare class AiCopilotService {
    private prisma;
    private configService;
    private readonly logger;
    private readonly openai;
    private readonly model;
    constructor(prisma: PrismaService, configService: ConfigService);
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
    findSimilarComplaints(complaintId: string): Promise<unknown>;
    copilotChat(complaintId: string, query: string): Promise<{
        answer: string | null;
        sources: any[];
    }>;
    trackAnalytics(officerId: string, complaintId: string | null, action: string, timeSaved?: number): Promise<{
        id: string;
        createdAt: Date;
        officerId: string;
        complaintId: string | null;
        action: string;
        timeSavedMinutes: number;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
}
