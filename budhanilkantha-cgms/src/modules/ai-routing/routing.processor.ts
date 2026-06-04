import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { AiRoutingService } from './ai-routing.service';
import { OfficerAssignmentService } from './officer-assignment.service';
import { PrismaService } from '../../common/services/prisma.service';
import { ComplaintStatus, RoutingStatus } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Processor('routing-queue')
export class RoutingProcessor extends WorkerHost {
  private readonly logger = new Logger(RoutingProcessor.name);

  constructor(
    private aiRoutingService: AiRoutingService,
    private officerAssignmentService: OfficerAssignmentService,
    private prisma: PrismaService,
    private eventEmitter: EventEmitter2,
  ) {
    super();
  }

  async process(job: Job<any>): Promise<any> {
    const { complaintId } = job.data;

    // 1. Idempotency Check: Fetch current routing record
    const currentRouting = await this.prisma.complaintRouting.findFirst({
      where: { complaintId, isCurrent: true },
    });

    // If it's already assigned or failed, skip (likely a retry or event replay)
    if (currentRouting && currentRouting.status !== RoutingStatus.PENDING_AI) {
      this.logger.warn(
        `Job skipped: Complaint ${complaintId} already has status ${currentRouting.status}`,
      );
      return;
    }

    // 2. Perform AI Analysis
    const aiResult = await this.aiRoutingService.analyzeComplaint(complaintId);

    // 3. Resolve Target Department and Officer
    let targetDepartmentId = aiResult.aiDepartmentId;
    let officerId = null;

    // Handle FAILED_AI path (AI timeout, Zod failure, etc. caught in service)
    if (aiResult.status === RoutingStatus.FAILED_AI) {
      this.logger.log(
        `AI routing failed for complaint ${complaintId}. Falling back to Administration.`,
      );
      const adminDept = await this.prisma.department.findUnique({
        where: { code: 'ADMINISTRATION' },
      });
      if (!adminDept) {
        throw new Error(
          'Critical Error: ADMINISTRATION department not found for fallback routing',
        );
      }
      targetDepartmentId = adminDept.id;
    }

    // 4. Officer Assignment
    if (targetDepartmentId) {
      officerId =
        await this.officerAssignmentService.findLeastWorkloadOfficer(
          targetDepartmentId,
        );
    }

    // 5. Update Database in a Transaction
    if (!targetDepartmentId) {
      throw new Error(
        'Critical Error: targetDepartmentId is missing during routing transaction',
      );
    }

    return this.executeRoutingTransaction(
      complaintId,
      currentRouting,
      aiResult,
      targetDepartmentId,
      officerId,
    );
  }

  private async executeRoutingTransaction(
    complaintId: string,
    currentRouting: any,
    aiResult: any,
    targetDepartmentId: string,
    officerId: string | null,
  ) {
    return this.prisma.$transaction(async (tx) => {
      // a) Update Routing Ledger (Update current to non-current)
      if (currentRouting) {
        await tx.complaintRouting.update({
          where: { id: currentRouting.id },
          data: { isCurrent: false },
        });
      }

      // b) Create New Routing Version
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

      // c) Update Complaint State
      await tx.complaint.update({
        where: { id: complaintId },
        data: {
          status: ComplaintStatus.ASSIGNED,
          departmentId: targetDepartmentId,
          officerId: officerId,
        },
      });

      // d) If officer assigned, update lastAssignedAt
      if (officerId) {
        await tx.user.update({
          where: { id: officerId },
          data: { lastAssignedAt: new Date() },
        });
      }

      // 6. Emit Events for Notifications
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

  @OnWorkerEvent('failed')
  async onFailed(job: Job, error: Error) {
    this.logger.error(`Routing job ${job.id} failed: ${error.message}`);

    // Issue #3: Permanent PENDING_AI Prevention
    // If retries are exhausted (job.attemptsMade is incremented before processing)
    if (job.attemptsMade >= (job.opts.attempts || 1)) {
      this.logger.warn(
        `Job ${job.id} exhausted all retries. Executing terminal fallback to ADMINISTRATION.`,
      );

      try {
        const { complaintId } = job.data;
        const currentRouting = await this.prisma.complaintRouting.findFirst({
          where: { complaintId, isCurrent: true },
        });

        if (
          !currentRouting ||
          currentRouting.status === RoutingStatus.PENDING_AI
        ) {
          const adminDept = await this.prisma.department.findUnique({
            where: { code: 'ADMINISTRATION' },
          });

          if (adminDept) {
            const officerId =
              await this.officerAssignmentService.findLeastWorkloadOfficer(
                adminDept.id,
              );

            await this.executeRoutingTransaction(
              complaintId,
              currentRouting,
              {
                status: RoutingStatus.FAILED_AI,
                aiRawResponse: { terminalError: error.message },
                aiCompletedAt: new Date(),
              },
              adminDept.id,
              officerId,
            );
            this.logger.log(
              `Terminal fallback successful for complaint ${complaintId}`,
            );
          }
        }
      } catch (fallbackError) {
        this.logger.error(
          `Critical: Terminal fallback failed for job ${job.id}: ${fallbackError.message}`,
        );
      }
    }
  }
}
