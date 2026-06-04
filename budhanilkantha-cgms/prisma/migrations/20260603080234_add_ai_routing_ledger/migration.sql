-- CreateEnum
CREATE TYPE "RoutingStatus" AS ENUM ('PENDING_AI', 'AI_ASSIGNED', 'ADMIN_APPROVED', 'ADMIN_REASSIGNED', 'FAILED_AI');

-- CreateEnum
CREATE TYPE "UrgencyLevel" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "lastAssignedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "ComplaintRouting" (
    "id" TEXT NOT NULL,
    "complaintId" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "isCurrent" BOOLEAN NOT NULL DEFAULT true,
    "status" "RoutingStatus" NOT NULL DEFAULT 'PENDING_AI',
    "aiDepartmentId" TEXT,
    "aiDepartmentNameSnapshot" TEXT,
    "aiConfidence" INTEGER,
    "systemConfidence" INTEGER,
    "finalConfidence" INTEGER,
    "aiUrgency" "UrgencyLevel",
    "aiReasoning" JSONB,
    "aiAlternatives" JSONB,
    "aiModel" TEXT,
    "aiPromptVersion" TEXT,
    "aiRawRequest" JSONB,
    "aiRawResponse" JSONB,
    "aiStartedAt" TIMESTAMP(3),
    "aiCompletedAt" TIMESTAMP(3),
    "targetDepartmentId" TEXT,
    "targetOfficerId" TEXT,
    "actorId" TEXT,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ComplaintRouting_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ComplaintRouting_complaintId_idx" ON "ComplaintRouting"("complaintId");

-- CreateIndex
CREATE INDEX "ComplaintRouting_isCurrent_idx" ON "ComplaintRouting"("isCurrent");

-- AddForeignKey
ALTER TABLE "ComplaintRouting" ADD CONSTRAINT "ComplaintRouting_complaintId_fkey" FOREIGN KEY ("complaintId") REFERENCES "Complaint"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComplaintRouting" ADD CONSTRAINT "ComplaintRouting_targetDepartmentId_fkey" FOREIGN KEY ("targetDepartmentId") REFERENCES "Department"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComplaintRouting" ADD CONSTRAINT "ComplaintRouting_targetOfficerId_fkey" FOREIGN KEY ("targetOfficerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComplaintRouting" ADD CONSTRAINT "ComplaintRouting_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
