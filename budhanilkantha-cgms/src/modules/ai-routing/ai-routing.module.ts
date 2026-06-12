import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { AiRoutingService } from './ai-routing.service';
import { AdminRoutingService } from './admin-routing.service';
import { OfficerAssignmentService } from './officer-assignment.service';
import { RoutingProcessor } from './routing.processor';
import { AiRoutingListener } from './ai-routing.listener';
import { AdminRoutingController } from './admin-routing.controller';
import { AuthModule } from '../auth/auth.module';
import { DeterministicRoutingService } from './deterministic-routing.service';
import { RoutingMetricsService } from './services/routing-metrics.service';
import { RoutingMetricsController } from './controllers/routing-metrics.controller';
import { DriftDetectionService } from './services/drift-detection.service';

@Module({
  imports: [
    AuthModule,
    BullModule.registerQueue({
      name: 'routing-queue',
    }),
  ],
  controllers: [AdminRoutingController, RoutingMetricsController],
  providers: [
    AiRoutingService,
    AdminRoutingService,
    OfficerAssignmentService,
    RoutingProcessor,
    AiRoutingListener,
    DeterministicRoutingService,
    RoutingMetricsService,
    DriftDetectionService,
  ],
  exports: [AiRoutingService, AdminRoutingService, DeterministicRoutingService, RoutingMetricsService, DriftDetectionService],
})
export class AiRoutingModule {}
