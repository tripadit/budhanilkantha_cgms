"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var AiCopilotService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiCopilotService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/services/prisma.service");
const config_1 = require("@nestjs/config");
const openai_1 = __importDefault(require("openai"));
const client_1 = require("@prisma/client");
const knowledge_base_service_1 = require("../knowledge-base/knowledge-base.service");
let AiCopilotService = AiCopilotService_1 = class AiCopilotService {
    prisma;
    configService;
    kbService;
    logger = new common_1.Logger(AiCopilotService_1.name);
    openai;
    model = 'gpt-4o-mini';
    constructor(prisma, configService, kbService) {
        this.prisma = prisma;
        this.configService = configService;
        this.kbService = kbService;
        const apiKey = this.configService.get('OPENAI_API_KEY');
        if (apiKey) {
            this.openai = new openai_1.default({ apiKey });
        }
        else {
            this.logger.error('OPENAI_API_KEY is not defined!');
        }
    }
    async getIntelligence(complaintId) {
        return await this.prisma.complaintIntelligence.findUnique({
            where: { complaintId },
        });
    }
    async generateIntelligence(complaintId) {
        const complaint = await this.prisma.complaint.findUnique({
            where: { id: complaintId },
        });
        if (!complaint)
            throw new Error('Complaint not found');
        const prompt = `
      As an expert municipal officer, analyze the following complaint and provide a structured intelligence report.
      
      Complaint Title: ${complaint.title}
      Complaint Description: ${complaint.description}
      Category: ${complaint.category}
      Ward: ${complaint.wardNumber}
      Location: ${complaint.location}
      
      Respond in JSON format with the following fields:
      {
        "executiveSummary": "A concise 2-sentence summary",
        "rootCause": "The underlying issue identified",
        "suggestedNextAction": "The immediate next step for the officer",
        "suggestedResolutionPath": "A step-by-step path to resolve this",
        "requiredEvidenceChecklist": ["item1", "item2"],
        "estimatedComplexity": "LOW | MEDIUM | HIGH"
      }
    `;
        const response = await this.openai.chat.completions.create({
            model: this.model,
            messages: [{ role: 'system', content: 'You are a helpful municipal assistant.' }, { role: 'user', content: prompt }],
            response_format: { type: 'json_object' },
        });
        const intelligence = JSON.parse(response.choices[0].message.content || '{}');
        return await this.prisma.complaintIntelligence.upsert({
            where: { complaintId },
            update: intelligence,
            create: {
                complaintId,
                ...intelligence,
            },
        });
    }
    async generateResolutionDraft(complaintId) {
        const complaint = await this.prisma.complaint.findUnique({
            where: { id: complaintId },
            include: {
                timeline: true,
                evidence: true,
                officer: true,
            },
        });
        if (!complaint)
            throw new Error('Complaint not found');
        const timelineText = complaint.timeline.map(t => `- ${t.createdAt}: ${t.status} - ${t.comment}`).join('\n');
        const evidenceText = complaint.evidence.map(e => `- ${e.fileName} (${e.caption || 'No caption'})`).join('\n');
        const prompt = `
      Generate a resolution draft for the following complaint.
      
      Title: ${complaint.title}
      Description: ${complaint.description}
      Timeline:
      ${timelineText}
      
      Evidence:
      ${evidenceText}
      
      Respond in JSON format with the following fields:
      {
        "internalReport": "A detailed technical report for internal records",
        "citizenMessage": "A polite, professional message to the citizen explaining the resolution",
        "closureNotes": "Brief notes for closing the ticket",
        "followUpRecommendations": "Any recommendations for future prevention"
      }
    `;
        const response = await this.openai.chat.completions.create({
            model: this.model,
            messages: [{ role: 'system', content: 'You are a professional municipal officer.' }, { role: 'user', content: prompt }],
            response_format: { type: 'json_object' },
        });
        return JSON.parse(response.choices[0].message.content || '{}');
    }
    async findSimilarComplaints(complaintId) {
        const complaint = await this.prisma.complaint.findUnique({
            where: { id: complaintId },
        });
        if (!complaint)
            throw new Error('Complaint not found');
        const similarComplaints = await this.prisma.complaint.findMany({
            where: {
                id: { not: complaintId },
                category: complaint.category,
                status: { in: [client_1.ComplaintStatus.RESOLVED, client_1.ComplaintStatus.CLOSED] },
            },
            take: 5,
            orderBy: { createdAt: 'desc' },
        });
        return similarComplaints.map(c => ({
            ...c,
            similarity: 0.8,
        }));
    }
    async copilotChat(complaintId, query, user) {
        const complaint = complaintId ? await this.prisma.complaint.findUnique({
            where: { id: complaintId },
            include: { intelligence: true, timeline: true },
        }) : null;
        const kbResults = await this.kbService.searchKnowledge(query, user, 5);
        const kbContext = kbResults.length > 0
            ? kbResults.map(r => `AUTHORITATIVE MUNICIPAL KNOWLEDGE: [${r.title}]\n${r.content}`).join('\n\n')
            : 'No specific municipal guidelines found for this query.';
        const systemPrompt = `
      You are the Officer Copilot for Budhanilkantha Municipality.
      
      STRICT RULES:
      1. Prefer official municipal knowledge provided in the context over generic AI assumptions.
      2. NEVER invent policies, guidelines, or SOPs.
      3. Cite article titles explicitly when answering (e.g., "According to [Waste SOP]...").
      4. If no supporting document exists in the KNOWLEDGE BASE, explicitly state that your answer is based on general best practices but no specific municipal policy was found.
      5. Be professional, concise, and action-oriented.
    `;
        const complaintContext = complaint ? `
      COMPLAINT CONTEXT:
      Title: ${complaint.title}
      Description: ${complaint.description}
      Current Status: ${complaint.status}
      Summary: ${complaint.intelligence?.executiveSummary}
    ` : 'No specific complaint context provided.';
        const prompt = `
      KNOWLEDGE BASE:
      ${kbContext}
      
      ${complaintContext}
      
      OFFICER QUESTION: ${query}
      
      Answer the query based on the rules.
    `;
        const response = await this.openai.chat.completions.create({
            model: this.model,
            messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: prompt }],
        });
        const officerId = user?.userId || user?.id;
        if (officerId) {
            await this.trackAnalytics(officerId, complaintId, 'KNOWLEDGE_SEARCH', 0, {
                query,
                foundKnowledge: kbResults.length > 0,
                articlesReturned: kbResults.length,
            });
            if (kbResults.length > 0) {
                for (const article of kbResults) {
                    await this.trackAnalytics(officerId, complaintId, 'ARTICLE_REFERENCED', 0, {
                        articleId: article.id,
                        articleTitle: article.title,
                    });
                }
            }
        }
        return {
            answer: response.choices[0].message.content,
            sources: kbResults.map(r => r.title),
        };
    }
    async trackAnalytics(officerId, complaintId, action, timeSaved = 5, metadata) {
        return await this.prisma.copilotAnalytics.create({
            data: {
                officerId,
                complaintId,
                action,
                timeSavedMinutes: timeSaved,
                metadata: metadata || {},
            },
        });
    }
};
exports.AiCopilotService = AiCopilotService;
exports.AiCopilotService = AiCopilotService = AiCopilotService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        config_1.ConfigService,
        knowledge_base_service_1.KnowledgeBaseService])
], AiCopilotService);
//# sourceMappingURL=ai-copilot.service.js.map