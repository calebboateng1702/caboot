ALTER TABLE "GameSession" ADD COLUMN "autoAdvance" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "showLeaderboard" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "pausedAt" TIMESTAMP(3);

ALTER TABLE "ParticipantAnswer" ADD COLUMN "awardedPoints" INTEGER NOT NULL DEFAULT 0;

CREATE TABLE "GameResult" (
  "id" TEXT NOT NULL,
  "sessionId" TEXT NOT NULL,
  "participantId" TEXT NOT NULL,
  "totalScore" INTEGER NOT NULL,
  "rank" INTEGER NOT NULL,
  "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "GameResult_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "GameResult_participantId_key" ON "GameResult"("participantId");

CREATE INDEX "GameResult_sessionId_idx" ON "GameResult"("sessionId");

ALTER TABLE "GameResult" ADD CONSTRAINT "GameResult_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "GameSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "GameResult" ADD CONSTRAINT "GameResult_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "GameParticipant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
