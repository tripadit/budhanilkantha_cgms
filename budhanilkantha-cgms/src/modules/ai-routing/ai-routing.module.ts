import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { AiRoutingService } from './ai-routing.service';
import { AdminRoutingService } from './admin-routing.service';
import { OfficerAssignmentService } from './officer-assignment.service';
import { RoutingProcessor } from './routing.processor';
import { AiRoutingListener } from './ai-routing.listener';
import { AdminRoutingController } from './admin-routing.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    AuthModule,
    BullModule.registerQueue({
      name: 'routing-queue',
    }),
  ],
  controllers: [AdminRoutingController],
  providers: [
    AiRoutingService,
    AdminRoutingService,
    OfficerAssignmentService,
    RoutingProcessor,
    AiRoutingListener,
  ],
  exports: [AiRoutingService, AdminRoutingService],
})
export class AiRoutingModule {}
