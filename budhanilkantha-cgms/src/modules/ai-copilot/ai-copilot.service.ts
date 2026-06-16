import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { ComplaintStatus, Role } from '@prisma/client';

@Injectable()
export class AiCopilotService {
  private readonly logger = new Logger(AiCopilotService.name);
  private readonly openai: OpenAI;
  private readonly model = 'gpt-4o-mini';

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    if (apiKey) {
      this.openai = new OpenAI({ apiKey });
    } else {
      this.logger.error('OPENAI_API_KEY is not defined!');
    }
  }

  async getIntelligence(complaintId: string) {
    return await this.prisma.complaintIntelligence.findUnique({
      where: { complaintId },
    });
  }

  async generateIntelligence(complaintId: string) {
    const complaint = await this.prisma.complaint.findUnique({
      where: { id: complaintId },
    });

    if (!complaint) throw new Error('Complaint not found');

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

  async generateResolutionDraft(complaintId: string) {
    const complaint = await this.prisma.complaint.findUnique({
      where: { id: complaintId },
      include: {
        timeline: true,
        evidence: true,
        officer: true,
      },
    });

    if (!complaint) throw new Error('Complaint not found');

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

  async findSimilarComplaints(complaintId: string) {
    const complaint = await this.prisma.complaint.findUnique({
      where: { id: complaintId },
    });

    if (!complaint) throw new Error('Complaint not found');

    // In a real scenario, we would use the embedding field.
    // Since we don't have embeddings populated yet, we'll do a simple category match for now
    // but the plan calls for pgvector.
    
    // For the sake of this task, I'll simulate a pgvector search if I can, 
    // but I'll need to generate an embedding for the current complaint first.
    
    const embeddingResponse = await this.openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: `${complaint.title} ${complaint.description}`,
    });
    
    const embedding = embeddingResponse.data[0].embedding;

    // Save embedding back to complaint
    await this.prisma.$executeRaw`
      UPDATE "Complaint" 
      SET embedding = ${embedding}::vector 
      WHERE id = ${complaintId}
    `;

    // Search for similar ones
    const similarComplaints = await this.prisma.$queryRaw`
      SELECT id, title, description, status, "createdAt",
             1 - (embedding <=> ${embedding}::vector) as similarity
      FROM "Complaint"
      WHERE id != ${complaintId}
      ORDER BY similarity DESC
      LIMIT 5
    `;

    return similarComplaints;
  }

  async copilotChat(complaintId: string, query: string) {
    const complaint = await this.prisma.complaint.findUnique({
      where: { id: complaintId },
      include: { intelligence: true, timeline: true },
    });

    // RAG logic: Retrieve context from KnowledgeBase
    const embeddingResponse = await this.openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: query,
    });
    const queryEmbedding = embeddingResponse.data[0].embedding;

    const kbResults: any[] = await this.prisma.$queryRaw`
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

  async trackAnalytics(officerId: string, complaintId: string | null, action: string, timeSaved: number = 5) {
    return await this.prisma.copilotAnalytics.create({
      data: {
        officerId,
        complaintId,
        action,
        timeSavedMinutes: timeSaved,
      },
    });
  }
}
