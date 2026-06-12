import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { AiRoutingService } from '../src/modules/ai-routing/ai-routing.service';
import { PrismaService } from '../src/common/services/prisma.service';
import { ComplaintStatus, Role } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

async function bootstrap() {
  console.log('--- INITIALIZING BENCHMARK RUNNER ---');
  
  const app = await NestFactory.createApplicationContext(AppModule);
  const aiRoutingService = app.get(AiRoutingService);
  const prisma = app.get(PrismaService);

  // 1. Load Dataset
  const datasetPath = path.join(__dirname, '../test/routing-benchmark-dataset.json');
  const dataset = JSON.parse(fs.readFileSync(datasetPath, 'utf8'));

  // 2. Setup Dummy Citizen for Benchmark
  const citizen = await prisma.user.upsert({
    where: { phoneNumber: '9999999999' },
    update: {},
    create: {
      phoneNumber: '9999999999',
      fullName: 'Benchmark Bot',
      role: Role.CITIZEN,
    },
  });

  // 3. Create BenchmarkRun record
  const benchmarkRun = await prisma.benchmarkRun.create({
    data: {
      version: 'v2.1.0',
      totalCases: dataset.length,
      passed: 0,
      failed: 0,
      accuracy: 0,
    },
  });

  const results = [];
  let passedCount = 0;
  let failedCount = 0;

  console.log(`Loaded ${dataset.length} cases. Starting execution...`);

  for (let i = 0; i < dataset.length; i++) {
    const tc = dataset[i];
    process.stdout.write(`[${i + 1}/${dataset.length}] Processing: ${tc.complaint.substring(0, 40)}... `);

    // 4. Create Temporary Benchmark Complaint
    const complaint = await prisma.complaint.create({
      data: {
        trackingNumber: `BMARK-${Date.now()}-${i}`,
        title: 'Benchmark Test',
        description: tc.complaint,
        category: tc.expectedPattern || 'General',
        citizenId: citizen.id,
        status: ComplaintStatus.SUBMITTED,
        location: 'Benchmark Location',
      },
    });

    try {
      // 5. Execute Real Consensus Layer Logic
      const aiResult = await aiRoutingService.analyzeComplaint(complaint.id);

      // 6. Evaluate Result
      const consensusDeptCode = (await prisma.department.findUnique({ where: { id: aiResult.aiDepartmentId } }))?.code;

      let resultStatus = 'FAIL';
      if (consensusDeptCode === tc.expectedDepartment) {
        resultStatus = 'PASS';
        passedCount++;
      } else {
        failedCount++;
      }

      // 7. Persist Case Result
      await prisma.benchmarkCaseResult.create({
        data: {
          benchmarkRunId: benchmarkRun.id,
          caseId: `case-${i}`,
          expectedDept: tc.expectedDepartment,
          actualDept: consensusDeptCode || 'UNKNOWN',
          result: resultStatus,
        },
      });

      results.push({
        complaintId: complaint.id,
        text: tc.complaint,
        expectedDepartment: tc.expectedDepartment,
        actualDepartment: consensusDeptCode,
        ruleDepartment: aiResult.ruleDepartmentCode,
        ruleScore: aiResult.ruleScore,
        gptDepartment: (aiResult.aiRawResponse as any)?.departmentCode,
        gptConfidence: aiResult.aiConfidence,
        consensusDepartment: consensusDeptCode,
        consensusReason: aiResult.consensusReason,
        finalConfidence: aiResult.finalConfidence,
        requiresHumanReview: aiResult.requiresHumanReview,
        result: resultStatus
      });

      console.log(`${resultStatus}`);

    } catch (error) {
      console.log(`ERROR: ${error.message}`);
      failedCount++;
      await prisma.benchmarkCaseResult.create({
        data: {
          benchmarkRunId: benchmarkRun.id,
          caseId: `case-${i}`,
          expectedDept: tc.expectedDepartment,
          actualDept: 'ERROR',
          result: 'FAIL',
        },
      });
      results.push({
        complaintId: complaint.id,
        error: error.message,
        result: 'FAIL'
      });
    } finally {
      // 8. Cleanup
      await prisma.complaintRouting.deleteMany({ where: { complaintId: complaint.id } });
      await prisma.complaintTimeline.deleteMany({ where: { complaintId: complaint.id } });
      await prisma.complaint.delete({ where: { id: complaint.id } });
    }
  }

  // 9. Update BenchmarkRun summary
  const finalAccuracy = (passedCount / dataset.length) * 100;
  await prisma.benchmarkRun.update({
    where: { id: benchmarkRun.id },
    data: {
      passed: passedCount,
      failed: failedCount,
      accuracy: finalAccuracy,
    },
  });

  const summary = {
    totalCases: dataset.length,
    passed: passedCount,
    failed: failedCount,
    departmentAccuracy: finalAccuracy + '%',
  };

  const finalOutput = {
    summary,
    results
  };

  const outputPath = path.join(__dirname, '../test/benchmark-results.json');
  fs.writeFileSync(outputPath, JSON.stringify(finalOutput, null, 2));

  console.log('\n--- BENCHMARK COMPLETE ---');
  console.log(JSON.stringify(summary, null, 2));
  console.log(`Full results saved to: ${outputPath}`);

  await app.close();
}

bootstrap().catch(err => {
  console.error('Benchmark Runner crashed:', err);
  process.exit(1);
});
