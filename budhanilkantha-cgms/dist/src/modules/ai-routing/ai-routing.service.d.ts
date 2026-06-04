import { PrismaService } from '../../common/services/prisma.service';
import { ConfigService } from '@nestjs/config';
export declare class AiRoutingService {
    private prisma;
    private configService;
    private readonly logger;
    private readonly openai;
    private readonly model;
    private readonly promptVersion;
    constructor(prisma: PrismaService, configService: ConfigService);
    analyzeComplaint(complaintId: string): Promise<{
        status: "FAILED_AI";
        aiStartedAt: Date;
        aiCompletedAt: Date;
        aiRawResponse: {
            error: string;
        };
        aiDepartmentId?: undefined;
        aiDepartmentNameSnapshot?: undefined;
        aiConfidence?: undefined;
        systemConfidence?: undefined;
        finalConfidence?: undefined;
        aiUrgency?: undefined;
        aiReasoning?: undefined;
        aiAlternatives?: undefined;
        aiModel?: undefined;
        aiPromptVersion?: undefined;
        aiRawRequest?: undefined;
    } | {
        aiDepartmentId: string;
        aiDepartmentNameSnapshot: string;
        aiConfidence: number;
        systemConfidence: number;
        finalConfidence: number;
        aiUrgency: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
        aiReasoning: string[];
        aiAlternatives: {
            departmentCode: string;
            confidence: number;
        }[];
        aiModel: string;
        aiPromptVersion: string;
        aiRawRequest: {
            model: string;
            messages: {
                role: string;
                content: string;
            }[];
            response_format: {
                type: string;
                json_schema: {
                    name: string;
                    strict: boolean;
                    schema: {
                        type: string;
                        properties: {
                            departmentCode: {
                                type: string;
                                enum: string[];
                            };
                            confidence: {
                                type: string;
                            };
                            urgency: {
                                type: string;
                                enum: string[];
                            };
                            reasoning: {
                                type: string;
                                items: {
                                    type: string;
                                };
                            };
                            alternatives: {
                                type: string;
                                items: {
                                    type: string;
                                    properties: {
                                        departmentCode: {
                                            type: string;
                                            enum: string[];
                                        };
                                        confidence: {
                                            type: string;
                                        };
                                    };
                                    required: string[];
                                    additionalProperties: boolean;
                                };
                            };
                        };
                        required: string[];
                        additionalProperties: boolean;
                    };
                };
            };
        };
        aiRawResponse: {
            departmentCode: string;
            confidence: number;
            urgency: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
            reasoning: string[];
            alternatives: {
                departmentCode: string;
                confidence: number;
            }[];
        };
        aiStartedAt: Date;
        aiCompletedAt: Date;
        status: "AI_ASSIGNED";
    } | {
        status: "FAILED_AI";
        aiStartedAt: Date;
        aiCompletedAt: Date;
        aiRawRequest: {
            model: string;
            messages: {
                role: string;
                content: string;
            }[];
            response_format: {
                type: string;
                json_schema: {
                    name: string;
                    strict: boolean;
                    schema: {
                        type: string;
                        properties: {
                            departmentCode: {
                                type: string;
                                enum: string[];
                            };
                            confidence: {
                                type: string;
                            };
                            urgency: {
                                type: string;
                                enum: string[];
                            };
                            reasoning: {
                                type: string;
                                items: {
                                    type: string;
                                };
                            };
                            alternatives: {
                                type: string;
                                items: {
                                    type: string;
                                    properties: {
                                        departmentCode: {
                                            type: string;
                                            enum: string[];
                                        };
                                        confidence: {
                                            type: string;
                                        };
                                    };
                                    required: string[];
                                    additionalProperties: boolean;
                                };
                            };
                        };
                        required: string[];
                        additionalProperties: boolean;
                    };
                };
            };
        };
        aiRawResponse: {
            error: any;
        };
        aiDepartmentId?: undefined;
        aiDepartmentNameSnapshot?: undefined;
        aiConfidence?: undefined;
        systemConfidence?: undefined;
        finalConfidence?: undefined;
        aiUrgency?: undefined;
        aiReasoning?: undefined;
        aiAlternatives?: undefined;
        aiModel?: undefined;
        aiPromptVersion?: undefined;
    }>;
    private calculateSystemConfidence;
}
