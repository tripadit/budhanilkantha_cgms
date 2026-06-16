-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'DEPARTMENT_HEAD';

-- AlterTable
ALTER TABLE "Department" ADD COLUMN     "email" TEXT,
ADD COLUMN     "emergencyContact" TEXT,
ADD COLUMN     "officeHours" TEXT,
ADD COLUMN     "phone" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true;
