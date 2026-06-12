-- AlterTable
ALTER TABLE "ComplaintRouting" ADD COLUMN     "conflictFlag" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "consensusReason" TEXT,
ADD COLUMN     "ruleDepartmentCode" TEXT,
ADD COLUMN     "ruleMatchedKeywords" JSONB,
ADD COLUMN     "ruleScore" INTEGER;
