-- CreateIndex
CREATE INDEX "ComplaintRouting_createdAt_targetDepartmentId_idx" ON "ComplaintRouting"("createdAt", "targetDepartmentId");

-- CreateIndex
CREATE INDEX "ComplaintRouting_contextualRuleId_idx" ON "ComplaintRouting"("contextualRuleId");

-- CreateIndex
CREATE INDEX "RoutingFeedback_feedbackType_originalDepartmentId_idx" ON "RoutingFeedback"("feedbackType", "originalDepartmentId");
