import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { BullModule } from '@nestjs/bullmq';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { CommonModule } from './common/common.module';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { ComplaintModule } from './modules/complaint/complaint.module';
import { DepartmentModule } from './modules/department/department.module';
import { NotificationModule } from './modules/notification/notification.module';
import { AiRoutingModule } from './modules/ai-routing/ai-routing.module';
import { SlaModule } from './modules/sla/sla.module';
import { PerformanceModule } from './modules/performance/performance.module';
import { AiCopilotModule } from './modules/ai-copilot/ai-copilot.module';
import { KnowledgeBaseModule } from './modules/knowledge-base/knowledge-base.module';
import { ExecutiveIntelligenceModule } from './modules/executive-intelligence/executive-intelligence.module';
import { join } from 'path';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: join(__dirname, '..', '.env'),
    }),
    ThrottlerModule.forRoot([{
      ttl: 60000,
      limit: 60,
    }]),
    EventEmitterModule.forRoot(),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        connection: {
          host: configService.get('REDIS_HOST', 'localhost'),
          port: configService.get('REDIS_PORT', 6379),
        },
      }),
      inject: [ConfigService],
    }),
    CommonModule,
    AuthModule,
    UserModule,
    ComplaintModule,
    DepartmentModule,
    NotificationModule,
    AiRoutingModule,
    SlaModule,
    PerformanceModule,
    AiCopilotModule,
    KnowledgeBaseModule,
    ExecutiveIntelligenceModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
