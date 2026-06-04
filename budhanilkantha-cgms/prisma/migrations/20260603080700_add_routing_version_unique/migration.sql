/*
  Warnings:

  - A unique constraint covering the columns `[complaintId,version]` on the table `ComplaintRouting` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "ComplaintRouting_complaintId_version_key" ON "ComplaintRouting"("complaintId", "version");

-- Custom: Add partial unique index to ensure only one isCurrent=true per complaint
CREATE UNIQUE INDEX "ComplaintRouting_complaintId_isCurrent_unique" 
ON "ComplaintRouting"("complaintId") 
WHERE ("isCurrent" = true);
