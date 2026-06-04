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
var RoutingProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoutingProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const bullmq_2 = require("bullmq");
const common_1 = require("@nestjs/common");
const ai_routing_service_1 = require("./ai-routing.service");
const officer_assignment_service_1 = require("./officer-assignment.service");
const prisma_service_1 = require("../../common/services/prisma.service");
const client_1 = require("@prisma/client");
const event_emitter_1 = require("@nestjs/event-emitter");
let RoutingProcessor = RoutingProcessor_1 = class RoutingProcessor extends bullmq_1.WorkerHost {
    aiRoutingService;
    officerAssignmentService;
    prisma;
    eventEmitter;
    logger = new common_1.Logger(RoutingProcessor_1.name);
    constructor(aiRoutingService, officerAssignmentService, prisma, eventEmitter) {
        super();
        this.aiRoutingService = aiRoutingService;
        this.officerAssignmentService = officerAssignmentService;
        this.prisma = prisma;
        this.eventEmitter = eventEmitter;
    }
    async process(job) {
        const { complaintId } = job.data;
        const currentRouting = await this.prisma.complaintRouting.findFirst({
            where: { complaintId, isCurrent: true },
        });
        if (currentRouting && currentRouting.status !== client_1.RoutingStatus.PENDING_AI) {
            this.logger.warn(`Job skipped: Complaint ${complaintId} already has status ${currentRouting.status}`);
            return;
        }
        const aiResult = await this.aiRoutingService.analyzeComplaint(complaintId);
        let targetDepartmentId = aiResult.aiDepartmentId;
        let officerId = null;
        if (aiResult.status === client_1.RoutingStatus.FAILED_AI) {
            this.logger.log(`AI routing failed for complaint ${complaintId}. Falling back to Administration.`);
            const adminDept = await this.prisma.department.findUnique({
                where: { code: 'ADMINISTRATION' },
            });
            if (!adminDept) {
                throw new Error('Critical Error: ADMINISTRATION department not found for fallback routing');
            }
            targetDepartmentId = adminDept.id;
        }
        if (targetDepartmentId) {
            officerId =
                await this.officerAssignmentService.findLeastWorkloadOfficer(targetDepartmentId);
        }
        if (!targetDepartmentId) {
            throw new Error('Critical Error: targetDepartmentId is missing during routing transaction');
        }
        return this.executeRoutingTransaction(complaintId, currentRouting, aiResult, targetDepartmentId, officerId);
    }
    async executeRoutingTransaction(complaintId, currentRouting, aiResult, targetDepartmentId, officerId) {
        return this.prisma.$transaction(async (tx) => {
            if (currentRouting) {
                await tx.complaintRouting.update({
                    where: { id: currentRouting.id },
                    data: { isCurrent: false },
                });
            }
            const newVersion = (currentRouting?.version || 0) + 1;
            const routingRecord = await tx.complaintRouting.create({
                data: {
                    complaintId,
                    version: newVersion,
                    isCurrent: true,
                    ...aiResult,
                    targetDepartmentId,
                    targetOfficerId: officerId,
                },
            });
            await tx.complaint.update({
                where: { id: complaintId },
                data: {
                    status: client_1.ComplaintStatus.ASSIGNED,
                    departmentId: targetDepartmentId,
                    officerId: officerId,
                },
            });
            if (officerId) {
                await tx.user.update({
                    where: { id: officerId },
                    data: { lastAssignedAt: new Date() },
                });
            }
            if (officerId) {
                this.eventEmitter.emit('complaint.assigned', {
                    complaintId,
                    officerId,
                });
            }
            this.eventEmitter.emit('complaint.status_updated', { complaintId });
            return routingRecord;
        });
    }
    async onFailed(job, error) {
        this.logger.error(`Routing job ${job.id} failed: ${error.message}`);
        if (job.attemptsMade >= (job.opts.attempts || 1)) {
            this.logger.warn(`Job ${job.id} exhausted all retries. Executing terminal fallback to ADMINISTRATION.`);
            try {
                const { complaintId } = job.data;
                const currentRouting = await this.prisma.complaintRouting.findFirst({
                    where: { complaintId, isCurrent: true },
                });
                if (!currentRouting ||
                    currentRouting.status === client_1.RoutingStatus.PENDING_AI) {
                    const adminDept = await this.prisma.department.findUnique({
                        where: { code: 'ADMINISTRATION' },
                    });
                    if (adminDept) {
                        const officerId = await this.officerAssignmentService.findLeastWorkloadOfficer(adminDept.id);
                        await this.executeRoutingTransaction(complaintId, currentRouting, {
                            status: client_1.RoutingStatus.FAILED_AI,
                            aiRawResponse: { terminalError: error.message },
                            aiCompletedAt: new Date(),
                        }, adminDept.id, officerId);
                        this.logger.log(`Terminal fallback successful for complaint ${complaintId}`);
                    }
                }
            }
            catch (fallbackError) {
                this.logger.error(`Critical: Terminal fallback failed for job ${job.id}: ${fallbackError.message}`);
            }
        }
    }
};
exports.RoutingProcessor = RoutingProcessor;
__decorate([
    (0, bullmq_1.OnWorkerEvent)('failed'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [bullmq_2.Job, Error]),
    __metadata("design:returntype", Promise)
], RoutingProcessor.prototype, "onFailed", null);
exports.RoutingProcessor = RoutingProcessor = RoutingProcessor_1 = __decorate([
    (0, bullmq_1.Processor)('routing-queue'),
    __metadata("design:paramtypes", [ai_routing_service_1.AiRoutingService,
        officer_assignment_service_1.OfficerAssignmentService,
        prisma_service_1.PrismaService,
        event_emitter_1.EventEmitter2])
], RoutingProcessor);
//# sourceMappingURL=routing.processor.js.map