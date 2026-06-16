import { Module } from '@nestjs/common';
import { ExecutiveIntelligenceService } from './executive-intelligence.service';
import { ExecutiveIntelligenceController } from './executive-intelligence.controller';

@Module({
  imports: [],
  controllers: [ExecutiveIntelligenceController],
  providers: [ExecutiveIntelligenceService],
  exports: [ExecutiveIntelligenceService],
})
export class ExecutiveIntelligenceModule {}
