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
var AiRoutingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiRoutingService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../common/services/prisma.service");
const config_1 = require("@nestjs/config");
const openai_1 = __importDefault(require("openai"));
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
const createRoutingSchema = (whitelist) => zod_1.z.object({
    departmentCode: zod_1.z.string().refine((val) => whitelist.includes(val), {
        message: 'Department code must be in the valid whitelist',
    }),
    confidence: zod_1.z.number().min(0).max(100),
    urgency: zod_1.z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
    reasoning: zod_1.z.array(zod_1.z.string()),
    alternatives: zod_1.z.array(zod_1.z.object({
        departmentCode: zod_1.z.string().refine((val) => whitelist.includes(val)),
        confidence: zod_1.z.number().min(0).max(100),
    })),
});
let AiRoutingService = AiRoutingService_1 = class AiRoutingService {
    prisma;
    configService;
    logger = new common_1.Logger(AiRoutingService_1.name);
    openai;
    model = 'gpt-4o-mini';
    promptVersion = 'v1.1.0';
    constructor(prisma, configService) {
        this.prisma = prisma;
        this.configService = configService;
        const apiKey = this.configService.get('OPENAI_API_KEY');
        if (apiKey) {
            this.logger.log(`OPENAI_API_KEY found (length: ${apiKey.length})`);
            this.openai = new openai_1.default({ apiKey });
        }
        else {
            this.logger.error('OPENAI_API_KEY is not defined in ConfigService!');
        }
    }
    async analyzeComplaint(complaintId) {
        if (!this.openai) {
            this.logger.error('AI Routing attempted but OpenAI client is not initialized due to missing API key.');
            return {
                status: client_1.RoutingStatus.FAILED_AI,
                aiStartedAt: new Date(),
                aiCompletedAt: new Date(),
                aiRawResponse: {
                    error: 'OpenAI API Key missing in environment configuration',
                },
            };
        }
        const aiStartedAt = new Date();
        const [complaint, departments] = await Promise.all([
            this.prisma.complaint.findUnique({ where: { id: complaintId } }),
            this.prisma.department.findMany(),
        ]);
        if (!complaint)
            throw new Error(`Complaint ${complaintId} not found`);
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
            this.logger.log(`Starting AI analysis for complaint: ${complaint.trackingNumber}`);
            const response = await this.openai.chat.completions.create(aiRawRequest, { timeout: 10000 });
            const aiCompletedAt = new Date();
            const rawContent = response.choices[0].message.content;
            if (!rawContent)
                throw new Error('OpenAI returned empty content');
            const aiResponse = JSON.parse(rawContent);
            const RoutingSchema = createRoutingSchema(departmentWhitelist);
            const result = RoutingSchema.parse(aiResponse);
            const matchedDept = departments.find((d) => d.code === result.departmentCode);
            if (!matchedDept)
                throw new Error(`AI returned invalid department code: ${result.departmentCode}`);
            const systemConfidence = this.calculateSystemConfidence(complaint, matchedDept);
            const finalConfidence = Math.round(result.confidence * 0.7 + systemConfidence * 0.3);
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
                status: client_1.RoutingStatus.AI_ASSIGNED,
            };
        }
        catch (error) {
            this.logger.error(`AI analysis failed: ${error.message}`);
            return {
                status: client_1.RoutingStatus.FAILED_AI,
                aiStartedAt,
                aiCompletedAt: new Date(),
                aiRawRequest,
                aiRawResponse: { error: error.message },
            };
        }
    }
    calculateSystemConfidence(complaint, matchedDept) {
        let score = 0;
        if (complaint.category.toLowerCase().includes(matchedDept.name.toLowerCase())) {
            score += 50;
        }
        if (complaint.description.length > 50) {
            score += 20;
        }
        if (complaint.location) {
            score += 30;
        }
        return score;
    }
};
exports.AiRoutingService = AiRoutingService;
exports.AiRoutingService = AiRoutingService = AiRoutingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        config_1.ConfigService])
], AiRoutingService);
//# sourceMappingURL=ai-routing.service.js.map