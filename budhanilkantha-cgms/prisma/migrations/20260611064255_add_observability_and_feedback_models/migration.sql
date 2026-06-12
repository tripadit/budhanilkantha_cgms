-- AlterTable
ALTER TABLE "ComplaintRouting" ADD COLUMN     "contextualRuleId" TEXT,
ADD COLUMN     "processingTimeMs" INTEGER;

-- CreateTable
CREATE TABLE "BenchmarkRun" (
    "id" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "totalCases" INTEGER NOT NULL,
    "passed" INTEGER NOT NULL,
    "failed" INTEGER NOT NULL,
    "accuracy" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BenchmarkRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BenchmarkCaseResult" (
    "id" TEXT NOT NULL,
    "benchmarkRunId" TEXT NOT NULL,
    "caseId" TEXT NOT NULL,
    "expectedDept" TEXT NOT NULL,
    "actualDept" TEXT NOT NULL,
    "result" TEXT NOT NULL,

    CONSTRAINT "BenchmarkCaseResult_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RoutingFeedback" (
    "id" TEXT NOT NULL,
    "complaintRoutingId" TEXT NOT NULL,
    "originalDepartmentId" TEXT NOT NULL,
    "finalDepartmentId" TEXT NOT NULL,
    "feedbackType" TEXT NOT NULL,
    "comment" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RoutingFeedback_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BenchmarkCaseResult_benchmarkRunId_idx" ON "BenchmarkCaseResult"("benchmarkRunId");

-- CreateIndex
CREATE INDEX "RoutingFeedback_complaintRoutingId_idx" ON "RoutingFeedback"("complaintRoutingId");

-- AddForeignKey
ALTER TABLE "BenchmarkCaseResult" ADD CONSTRAINT "BenchmarkCaseResult_benchmarkRunId_fkey" FOREIGN KEY ("benchmarkRunId") REFERENCES "BenchmarkRun"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoutingFeedback" ADD CONSTRAINT "RoutingFeedback_complaintRoutingId_fkey" FOREIGN KEY ("complaintRoutingId") REFERENCES "ComplaintRouting"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
