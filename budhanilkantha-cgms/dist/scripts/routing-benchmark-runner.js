"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("../src/app.module");
const ai_routing_service_1 = require("../src/modules/ai-routing/ai-routing.service");
const prisma_service_1 = require("../src/common/services/prisma.service");
const client_1 = require("@prisma/client");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
async function bootstrap() {
    console.log('--- INITIALIZING BENCHMARK RUNNER ---');
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule);
    const aiRoutingService = app.get(ai_routing_service_1.AiRoutingService);
    const prisma = app.get(prisma_service_1.PrismaService);
    const datasetPath = path.join(__dirname, '../test/routing-benchmark-dataset.json');
    const dataset = JSON.parse(fs.readFileSync(datasetPath, 'utf8'));
    const citizen = await prisma.user.upsert({
        where: { phoneNumber: '9999999999' },
        update: {},
        create: {
            phoneNumber: '9999999999',
            fullName: 'Benchmark Bot',
            role: client_1.Role.CITIZEN,
        },
    });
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
        const complaint = await prisma.complaint.create({
            data: {
                trackingNumber: `BMARK-${Date.now()}-${i}`,
                title: 'Benchmark Test',
                description: tc.complaint,
                category: tc.expectedPattern || 'General',
                citizenId: citizen.id,
                status: client_1.ComplaintStatus.SUBMITTED,
                location: 'Benchmark Location',
            },
        });
        try {
            const aiResult = await aiRoutingService.analyzeComplaint(complaint.id);
            const consensusDeptCode = (await prisma.department.findUnique({ where: { id: aiResult.aiDepartmentId } }))?.code;
            let resultStatus = 'FAIL';
            if (consensusDeptCode === tc.expectedDepartment) {
                resultStatus = 'PASS';
                passedCount++;
            }
            else {
                failedCount++;
            }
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
                gptDepartment: aiResult.aiRawResponse?.departmentCode,
                gptConfidence: aiResult.aiConfidence,
                consensusDepartment: consensusDeptCode,
                consensusReason: aiResult.consensusReason,
                finalConfidence: aiResult.finalConfidence,
                requiresHumanReview: aiResult.requiresHumanReview,
                result: resultStatus
            });
            console.log(`${resultStatus}`);
        }
        catch (error) {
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
        }
        finally {
            await prisma.complaintRouting.deleteMany({ where: { complaintId: complaint.id } });
            await prisma.complaintTimeline.deleteMany({ where: { complaintId: complaint.id } });
            await prisma.complaint.delete({ where: { id: complaint.id } });
        }
    }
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
//# sourceMappingURL=routing-benchmark-runner.js.map