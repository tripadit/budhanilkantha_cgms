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
let AiCopilotService = AiCopilotService_1 = class AiCopilotService {
    prisma;
    configService;
    logger = new common_1.Logger(AiCopilotService_1.name);
    openai;
    model = 'gpt-4o-mini';
    constructor(prisma, configService) {
        this.prisma = prisma;
        this.configService = configService;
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
        const embeddingResponse = await this.openai.embeddings.create({
            model: 'text-embedding-3-small',
            input: `${complaint.title} ${complaint.description}`,
        });
        const embedding = embeddingResponse.data[0].embedding;
        await this.prisma.$executeRaw `
      UPDATE "Complaint" 
      SET embedding = ${embedding}::vector 
      WHERE id = ${complaintId}
    `;
        const similarComplaints = await this.prisma.$queryRaw `
      SELECT id, title, description, status, "createdAt",
             1 - (embedding <=> ${embedding}::vector) as similarity
      FROM "Complaint"
      WHERE id != ${complaintId}
      ORDER BY similarity DESC
      LIMIT 5
    `;
        return similarComplaints;
    }
    async copilotChat(complaintId, query) {
        const complaint = await this.prisma.complaint.findUnique({
            where: { id: complaintId },
            include: { intelligence: true, timeline: true },
        });
        const embeddingResponse = await this.openai.embeddings.create({
            model: 'text-embedding-3-small',
            input: query,
        });
        const queryEmbedding = embeddingResponse.data[0].embedding;
        const kbResults = await this.prisma.$queryRaw `
      SELECT title, content, 1 - (embedding <=> ${queryEmbedding}::vector) as similarity
      FROM "CopilotKnowledgeBase"
      ORDER BY similarity DESC
      LIMIT 3
    `;
        const kbContext = kbResults.map(r => `[KB: ${r.title}] ${r.content}`).join('\n\n');
        const prompt = `
      You are the Officer Copilot for Budhanilkantha Municipality.
      
      CONTEXT:
      Complaint: ${complaint?.title}
      Description: ${complaint?.description}
      Summary: ${complaint?.intelligence?.executiveSummary}
      
      KNOWLEDGE BASE:
      ${kbContext}
      
      Officer Query: ${query}
      
      Answer the query based on the context and knowledge base. Be professional and helpful.
    `;
        const response = await this.openai.chat.completions.create({
            model: this.model,
            messages: [{ role: 'system', content: 'You are an intelligent municipal copilot.' }, { role: 'user', content: prompt }],
        });
        return {
            answer: response.choices[0].message.content,
            sources: kbResults.filter(r => r.similarity > 0.7).map(r => r.title),
        };
    }
    async trackAnalytics(officerId, complaintId, action, timeSaved = 5) {
        return await this.prisma.copilotAnalytics.create({
            data: {
                officerId,
                complaintId,
                action,
                timeSavedMinutes: timeSaved,
            },
        });
    }
};
exports.AiCopilotService = AiCopilotService;
exports.AiCopilotService = AiCopilotService = AiCopilotService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        config_1.ConfigService])
], AiCopilotService);
//# sourceMappingURL=ai-copilot.service.js.map