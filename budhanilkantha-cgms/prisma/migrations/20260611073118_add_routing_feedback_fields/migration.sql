-- AlterTable
ALTER TABLE "RoutingFeedback" ADD COLUMN     "correctionCount" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "feedbackCategory" TEXT,
ADD COLUMN     "feedbackReason" TEXT,
ADD COLUMN     "finalOfficerId" TEXT,
ADD COLUMN     "originalOfficerId" TEXT,
ALTER COLUMN "originalDepartmentId" DROP NOT NULL,
ALTER COLUMN "finalDepartmentId" DROP NOT NULL;
