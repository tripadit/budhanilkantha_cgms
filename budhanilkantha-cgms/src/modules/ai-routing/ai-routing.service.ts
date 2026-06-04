import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { RoutingStatus, UrgencyLevel } from '@prisma/client';
import { z } from 'zod';

// Issue #2: Zod validation schema factory
const createRoutingSchema = (whitelist: string[]) =>
  z.object({
    departmentCode: z.string().refine((val) => whitelist.includes(val), {
      message: 'Department code must be in the valid whitelist',
    }),
    confidence: z.number().min(0).max(100),
    urgency: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
    reasoning: z.array(z.string()),
    alternatives: z.array(
      z.object({
        departmentCode: z.string().refine((val) => whitelist.includes(val)),
        confidence: z.number().min(0).max(100),
      }),
    ),
  });

@Injectable()
export class AiRoutingService {
  private readonly logger = new Logger(AiRoutingService.name);
  private readonly openai: OpenAI;
  private readonly model = 'gpt-4o-mini';
  private readonly promptVersion = 'v1.1.0';

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    if (apiKey) {
      this.logger.log(`OPENAI_API_KEY found (length: ${apiKey.length})`);
      this.openai = new OpenAI({ apiKey });
    } else {
      this.logger.error('OPENAI_API_KEY is not defined in ConfigService!');
    }
  }

  async analyzeComplaint(complaintId: string) {
    if (!this.openai) {
      this.logger.error(
        'AI Routing attempted but OpenAI client is not initialized due to missing API key.',
      );
      return {
        status: RoutingStatus.FAILED_AI,
        aiStartedAt: new Date(),
        aiCompletedAt: new Date(),
        aiRawResponse: {
          error: 'OpenAI API Key missing in environment configuration',
        },
      };
    }
    const aiStartedAt = new Date();

    // 1. Fetch complaint and valid departments
    const [complaint, departments] = await Promise.all([
      this.prisma.complaint.findUnique({ where: { id: complaintId } }),
      this.prisma.department.findMany(),
    ]);

    if (!complaint) throw new Error(`Complaint ${complaintId} not found`);

    // Issue #1: Use department codes for whitelist
    const departmentWhitelist = departments.map((d) => d.code);

    const aiRawRequest = {
      model: this.model,
      messages: [
        {
          role: 'system',
          content: `You are a municipality complaint classifier. Analyze grievances and route them.
Valid department codes: ${departmentWhitelist.join(', ')}.
Output strictly JSON.`,
        },
        {
          role: 'user',
          content: `Title: ${complaint.title}\nDescription: ${complaint.description}\nCategory: ${complaint.category}`,
        },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'complaint_routing',
          strict: true,
          schema: {
            type: 'object',
            properties: {
              departmentCode: { type: 'string', enum: departmentWhitelist },
              confidence: { type: 'number' },
              urgency: {
                type: 'string',
                enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
              },
              reasoning: { type: 'array', items: { type: 'string' } },
              alternatives: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    departmentCode: {
                      type: 'string',
                      enum: departmentWhitelist,
                    },
                    confidence: { type: 'number' },
                  },
                  required: ['departmentCode', 'confidence'],
                  additionalProperties: false,
                },
              },
            },
            required: [
              'departmentCode',
              'confidence',
              'urgency',
              'reasoning',
              'alternatives',
            ],
            additionalProperties: false,
          },
        },
      },
    };

    try {
      this.logger.log(
        `Starting AI analysis for complaint: ${complaint.trackingNumber}`,
      );

      const response = await this.openai.chat.completions.create(
        aiRawRequest as any,
        { timeout: 10000 },
      );

      const aiCompletedAt = new Date();
      const rawContent = response.choices[0].message.content;
      if (!rawContent) throw new Error('OpenAI returned empty content');

      const aiResponse = JSON.parse(rawContent);

      // Issue #2: Zod validation against live whitelist
      const RoutingSchema = createRoutingSchema(departmentWhitelist);
      const result = RoutingSchema.parse(aiResponse);

      // 2. Resolve Department using code
      const matchedDept = departments.find(
        (d) => d.code === result.departmentCode,
      );
      if (!matchedDept)
        throw new Error(
          `AI returned invalid department code: ${result.departmentCode}`,
        );

      // 3. Calculate Hybrid Confidence
      const systemConfidence = this.calculateSystemConfidence(
        complaint,
        matchedDept,
      );
      const finalConfidence = Math.round(
        result.confidence * 0.7 + systemConfidence * 0.3,
      );

      return {
        aiDepartmentId: matchedDept.id,
        aiDepartmentNameSnapshot: matchedDept.name,
        aiConfidence: result.confidence,
        systemConfidence,
        finalConfidence,
        aiUrgency: result.urgency,
        aiReasoning: result.reasoning,
        aiAlternatives: result.alternatives,
        aiModel: this.model,
        aiPromptVersion: this.promptVersion,
        aiRawRequest,
        aiRawResponse: result,
        aiStartedAt,
        aiCompletedAt,
        status: RoutingStatus.AI_ASSIGNED,
      };
    } catch (error) {
      this.logger.error(`AI analysis failed: ${error.message}`);
      return {
        status: RoutingStatus.FAILED_AI,
        aiStartedAt,
        aiCompletedAt: new Date(),
        aiRawRequest,
        aiRawResponse: { error: error.message },
      };
    }
  }

  private calculateSystemConfidence(complaint: any, matchedDept: any): number {
    let score = 0;

    // Rule 1: Category match (Using name for keyword matching)
    if (
      complaint.category.toLowerCase().includes(matchedDept.name.toLowerCase())
    ) {
      score += 50;
    }

    // Rule 2: Description length
    if (complaint.description.length > 50) {
      score += 20;
    }

    // Rule 3: Location provided
    if (complaint.location) {
      score += 30;
    }

    return score;
  }
}
