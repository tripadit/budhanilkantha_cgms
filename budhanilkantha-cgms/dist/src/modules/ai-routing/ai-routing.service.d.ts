import { PrismaService } from '../../common/services/prisma.service';
import { ConfigService } from '@nestjs/config';
import { DeterministicRoutingService } from './deterministic-routing.service';
export declare class AiRoutingService {
    private prisma;
    private configService;
    private deterministicService;
    private readonly logger;
    private readonly openai;
    private readonly model;
    private readonly promptVersion;
    private consecutiveFailures;
    private circuitOpenUntil;
    private readonly MAX_FAILURES;
    private readonly CIRCUIT_OPEN_MS;
    constructor(prisma: PrismaService, configService: ConfigService, deterministicService: DeterministicRoutingService);
    analyzeComplaint(complaintId: string): Promise<{
        status: "FAILED_AI";
        aiStartedAt: Date;
        aiCompletedAt: Date;
        aiRawResponse: {
            error: string;
            message?: undefined;
        };
        aiDepartmentId?: undefined;
        aiDepartmentNameSnapshot?: undefined;
        aiConfidence?: undefined;
        systemConfidence?: undefined;
        finalConfidence?: undefined;
        aiUrgency?: undefined;
        aiReasoning?: undefined;
        aiAlternatives?: undefined;
        keywordsDetected?: undefined;
        departmentMatchReason?: undefined;
        urgencyReason?: undefined;
        requiresHumanReview?: undefined;
        complaintPattern?: undefined;
        ruleDepartmentCode?: undefined;
        ruleScore?: undefined;
        ruleMatchedKeywords?: undefined;
        consensusReason?: undefined;
        conflictFlag?: undefined;
        contextualRuleId?: undefined;
        processingTimeMs?: undefined;
        aiModel?: undefined;
        aiPromptVersion?: undefined;
        aiRawRequest?: undefined;
    } | {
        aiDepartmentId: string;
        aiDepartmentNameSnapshot: string;
        aiConfidence: number;
        systemConfidence: number;
        finalConfidence: number;
        aiUrgency: "MEDIUM";
        aiReasoning: string[];
        aiAlternatives: never[];
        keywordsDetected: string[];
        departmentMatchReason: string;
        urgencyReason: string;
        requiresHumanReview: boolean;
        complaintPattern: string;
        ruleDepartmentCode: string;
        ruleScore: number;
        ruleMatchedKeywords: string[];
        consensusReason: string;
        conflictFlag: boolean;
        contextualRuleId: string | null;
        processingTimeMs: number;
        aiModel: string;
        aiPromptVersion: string;
        aiRawRequest: {};
        aiRawResponse: {
            message: string;
            error?: undefined;
        };
        aiStartedAt: Date;
        aiCompletedAt: Date;
        status: "AI_ASSIGNED";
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
        keywordsDetected: string[];
        departmentMatchReason: string;
        urgencyReason: string;
        requiresHumanReview: boolean;
        complaintPattern: string;
        ruleDepartmentCode: string;
        ruleScore: number;
        ruleMatchedKeywords: string[];
        consensusReason: string;
        conflictFlag: boolean;
        contextualRuleId: string | null;
        processingTimeMs: number;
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
                            keywordsDetected: {
                                type: string;
                                items: {
                                    type: string;
                                };
                            };
                            departmentMatchReason: {
                                type: string;
                            };
                            urgencyReason: {
                                type: string;
                            };
                            requiresHumanReview: {
                                type: string;
                            };
                            complaintPattern: {
                                type: string;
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
            keywordsDetected: string[];
            departmentMatchReason: string;
            urgencyReason: string;
            requiresHumanReview: boolean;
            complaintPattern: string;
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
                            keywordsDetected: {
                                type: string;
                                items: {
                                    type: string;
                                };
                            };
                            departmentMatchReason: {
                                type: string;
                            };
                            urgencyReason: {
                                type: string;
                            };
                            requiresHumanReview: {
                                type: string;
                            };
                            complaintPattern: {
                                type: string;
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
            message?: undefined;
        };
        processingTimeMs: number;
        aiDepartmentId?: undefined;
        aiDepartmentNameSnapshot?: undefined;
        aiConfidence?: undefined;
        systemConfidence?: undefined;
        finalConfidence?: undefined;
        aiUrgency?: undefined;
        aiReasoning?: undefined;
        aiAlternatives?: undefined;
        keywordsDetected?: undefined;
        departmentMatchReason?: undefined;
        urgencyReason?: undefined;
        requiresHumanReview?: undefined;
        complaintPattern?: undefined;
        ruleDepartmentCode?: undefined;
        ruleScore?: undefined;
        ruleMatchedKeywords?: undefined;
        consensusReason?: undefined;
        conflictFlag?: undefined;
        contextualRuleId?: undefined;
        aiModel?: undefined;
        aiPromptVersion?: undefined;
    }>;
    private resolveConsensus;
    private calculateSystemConfidence;
}
