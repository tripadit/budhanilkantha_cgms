-- CreateEnum
CREATE TYPE "SlaStatus" AS ENUM ('ON_TRACK', 'WARNING', 'BREACHED');

-- AlterTable
ALTER TABLE "Complaint" ADD COLUMN     "slaBreachedAt" TIMESTAMP(3),
ADD COLUMN     "slaDeadline" TIMESTAMP(3),
ADD COLUMN     "slaStatus" "SlaStatus" NOT NULL DEFAULT 'ON_TRACK';

-- CreateTable
CREATE TABLE "DepartmentSla" (
    "id" TEXT NOT NULL,
    "departmentId" TEXT NOT NULL,
    "targetHours" INTEGER NOT NULL DEFAULT 72,
    "warningHours" INTEGER NOT NULL DEFAULT 48,
    "escalationHours" INTEGER NOT NULL DEFAULT 96,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DepartmentSla_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DepartmentSla_departmentId_key" ON "DepartmentSla"("departmentId");

-- CreateIndex
CREATE INDEX "Complaint_slaStatus_idx" ON "Complaint"("slaStatus");

-- AddForeignKey
ALTER TABLE "DepartmentSla" ADD CONSTRAINT "DepartmentSla_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
