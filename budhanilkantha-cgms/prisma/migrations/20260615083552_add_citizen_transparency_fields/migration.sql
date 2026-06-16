/*
  Warnings:

  - A unique constraint covering the columns `[publicToken]` on the table `Complaint` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Complaint" ADD COLUMN     "publicToken" TEXT,
ADD COLUMN     "verificationStatus" TEXT,
ADD COLUMN     "verifiedAt" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "Complaint_publicToken_key" ON "Complaint"("publicToken");

-- CreateIndex
CREATE INDEX "Complaint_publicToken_idx" ON "Complaint"("publicToken");
