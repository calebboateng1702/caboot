-- CreateIndex
CREATE INDEX "GameParticipant_sessionId_status_idx" ON "GameParticipant"("sessionId", "status");

-- CreateIndex
CREATE INDEX "GameSession_hostId_status_endedAt_idx" ON "GameSession"("hostId", "status", "endedAt");

-- CreateIndex
CREATE INDEX "GameSession_status_expiresAt_idx" ON "GameSession"("status", "expiresAt");

-- CreateIndex
CREATE INDEX "ParticipantAnswer_sessionQuestionId_idx" ON "ParticipantAnswer"("sessionQuestionId");

-- CreateIndex
CREATE INDEX "Quiz_ownerId_updatedAt_idx" ON "Quiz"("ownerId", "updatedAt");
