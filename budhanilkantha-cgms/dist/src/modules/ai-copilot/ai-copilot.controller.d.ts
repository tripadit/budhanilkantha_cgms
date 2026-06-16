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
    findSimilar(complaintId: string, req: any): Promise<unknown>;
    chat(body: {
        complaintId: string;
        query: string;
    }, req: any): Promise<{
        answer: string | null;
        sources: any[];
    }>;
}
