import { AiCopilotService } from './ai-copilot.service';
export declare class AiCopilotController {
    private readonly aiCopilotService;
    constructor(aiCopilotService: AiCopilotService);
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
    generateIntelligence(complaintId: string, req: any): Promise<{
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
    generateResolutionDraft(complaintId: string, req: any): Promise<any>;
    findSimilar(complaintId: string, req: any): Promise<{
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
    chat(body: {
        complaintId: string;
        query: string;
    }, req: any): Promise<{
        answer: string | null;
        sources: any[];
    }>;
}
