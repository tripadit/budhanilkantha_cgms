-- AlterTable
ALTER TABLE "ComplaintRouting" ADD COLUMN     "complaintPattern" TEXT,
ADD COLUMN     "departmentMatchReason" TEXT,
ADD COLUMN     "keywordsDetected" JSONB,
ADD COLUMN     "requiresHumanReview" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "urgencyReason" TEXT;
