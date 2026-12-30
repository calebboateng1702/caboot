CREATE TYPE "SessionStatus" AS ENUM ('LOBBY', 'RUNNING', 'PAUSED', 'COMPLETED', 'CANCELLED');

CREATE TYPE "ParticipantStatus" AS ENUM ('ACTIVE', 'REMOVED');

CREATE TABLE "GameSession" (
  "id" TEXT NOT NULL,
  "quizId" TEXT,
  "hostId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "pin" TEXT NOT NULL,
  "activePin" TEXT,
  "status" "SessionStatus" NOT NULL DEFAULT 'LOBBY',
  "allowLateJoin" BOOLEAN NOT NULL DEFAULT false,
  "currentIndex" INTEGER NOT NULL DEFAULT -1,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "startedAt" TIMESTAMP(3),
  "endedAt" TIMESTAMP(3),
  CONSTRAINT "GameSession_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SessionQuestion" (
  "id" TEXT NOT NULL,
  "sessionId" TEXT NOT NULL,
  "orderIndex" INTEGER NOT NULL,
  "snapshot" JSONB NOT NULL,
  "openedAt" TIMESTAMP(3),
  "deadlineAt" TIMESTAMP(3),
  "closedAt" TIMESTAMP(3),
  CONSTRAINT "SessionQuestion_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "GameParticipant" (
  "id" TEXT NOT NULL,
  "sessionId" TEXT NOT NULL,
  "userId" TEXT,
  "nickname" TEXT NOT NULL,
  "nicknameKey" TEXT NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "status" "ParticipantStatus" NOT NULL DEFAULT 'ACTIVE',
  "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "GameParticipant_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ParticipantAnswer" (
  "id" TEXT NOT NULL,
  "participantId" TEXT NOT NULL,
  "sessionQuestionId" TEXT NOT NULL,
  "selected" INTEGER NOT NULL,
  "isCorrect" BOOLEAN NOT NULL,
  "submittedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ParticipantAnswer_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "GameSession_activePin_key" ON "GameSession"("activePin");

CREATE INDEX "GameSession_hostId_idx" ON "GameSession"("hostId");

CREATE UNIQUE INDEX "SessionQuestion_sessionId_orderIndex_key" ON "SessionQuestion"("sessionId", "orderIndex");

CREATE UNIQUE INDEX "GameParticipant_sessionId_nicknameKey_key" ON "GameParticipant"("sessionId", "nicknameKey");

CREATE UNIQUE INDEX "GameParticipant_tokenHash_key" ON "GameParticipant"("tokenHash");

CREATE UNIQUE INDEX "ParticipantAnswer_participantId_sessionQuestionId_key" ON "ParticipantAnswer"("participantId", "sessionQuestionId");

ALTER TABLE "GameSession" ADD CONSTRAINT "GameSession_quizId_fkey" FOREIGN KEY ("quizId") REFERENCES "Quiz"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "GameSession" ADD CONSTRAINT "GameSession_hostId_fkey" FOREIGN KEY ("hostId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "SessionQuestion" ADD CONSTRAINT "SessionQuestion_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "GameSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "GameParticipant" ADD CONSTRAINT "GameParticipant_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "GameSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "GameParticipant" ADD CONSTRAINT "GameParticipant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "ParticipantAnswer" ADD CONSTRAINT "ParticipantAnswer_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "GameParticipant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ParticipantAnswer" ADD CONSTRAINT "ParticipantAnswer_sessionQuestionId_fkey" FOREIGN KEY ("sessionQuestionId") REFERENCES "SessionQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
