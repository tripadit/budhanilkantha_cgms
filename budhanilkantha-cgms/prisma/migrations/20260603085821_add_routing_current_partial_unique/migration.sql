-- Create a partial unique index to ensure only one "current" record per complaint
CREATE UNIQUE INDEX "ComplaintRouting_complaintId_isCurrent_key" ON "ComplaintRouting"("complaintId") WHERE "isCurrent" = true;
