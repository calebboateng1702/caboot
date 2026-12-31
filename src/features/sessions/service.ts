import { randomInt } from "node:crypto";
import { db } from "@/lib/db";
import { hashToken, newToken } from "@/features/auth/service";
import { score, standings } from "./scoring";
import type { HostState, LiveQuestion, PlayerState } from "./types";

const PIN_MS = 4 * 60 * 60 * 1000;
export const MAX_PLAYERS = 200;
const LIVE = ["LOBBY", "RUNNING", "PAUSED"] as const;
export type Snapshot = {
  type: string; prompt: string; timeLimit: number; points: number; explanation: string | null;
  options: { text: string; isCorrect: boolean }[];
};
export class GameError extends Error {}
const fail = (message: string): never => { throw new GameError(message); };
const isDuplicate = (e: unknown) => (e as { code?: string }).code === "P2002";

// Abandoned games that had started are completed, so their results still reach reports.
export async function expireOld() {
  const old = await db.gameSession.findMany({ where: { status: { in: [...LIVE] }, expiresAt: { lte: new Date() } } });
  for (const session of old) await end(session.id);
}

export async function createSession(hostId: string, quizId: string) {
  const quiz = await db.quiz.findFirst({
    where: { id: quizId, ownerId: hostId, status: "PUBLISHED" },
    include: { questions: { orderBy: { orderIndex: "asc" }, include: { options: { orderBy: { orderIndex: "asc" } } } } },
  });
  if (!quiz) return null;
  await expireOld();
  for (let attempt = 0; attempt < 10; attempt++) {
    const pin = String(randomInt(100000, 1000000));
    try {
      return await db.gameSession.create({
        data: {
          hostId, quizId, title: quiz.title, pin, activePin: pin, expiresAt: new Date(Date.now() + PIN_MS),
          questions: { create: quiz.questions.map((q, orderIndex) => ({ orderIndex, snapshot: {
            type: q.type, prompt: q.prompt, timeLimit: q.timeLimit, points: q.points, explanation: q.explanation,
            options: q.options.map((o) => ({ text: o.text, isCorrect: o.isCorrect })),
          } satisfies Snapshot })) },
        },
      });
    } catch (e) {
      if (!isDuplicate(e)) throw e;
    }
  }
  throw new Error("Could not allocate a PIN");
}

export async function join(pin: string, nickname: string, userId: string | null = null, avatar = "🦊") {
  const session = await db.gameSession.findUnique({ where: { activePin: pin } });
  if (!session || session.expiresAt <= new Date()) return fail("No game found with that PIN.");
  if (session.status !== "LOBBY" && !session.allowLateJoin) return fail("This game has already started.");
  const name = nickname.normalize("NFKC").replace(/\s+/g, " ").trim();
  if (name.length < 2 || name.length > 20) return fail("Use a nickname of 2 to 20 characters.");
  const count = await db.gameParticipant.count({ where: { sessionId: session.id, status: "ACTIVE" } });
  if (count >= MAX_PLAYERS) return fail("This game is full.");
  const token = newToken();
  try {
    const player = await db.gameParticipant.create({
      data: { sessionId: session.id, userId, nickname: name, nicknameKey: name.toLowerCase(), avatar, tokenHash: hashToken(token) },
    });
    return { token, participantId: player.id, sessionId: session.id };
  } catch (e) {
    if (isDuplicate(e)) return fail("That nickname is taken in this game.");
    throw e;
  }
}

export async function playerForToken(token: string) {
  const player = await db.gameParticipant.findUnique({ where: { tokenHash: hashToken(token) } });
  return player?.status === "ACTIVE" ? player : fail("You are no longer in this game.");
}

export async function assertHost(sessionId: string, userId: string) {
  const session = await db.gameSession.findFirst({ where: { id: sessionId, hostId: userId } });
  return session ?? fail("Game not found.");
}

export async function closeQuestion(sessionId: string, questionId?: string) {
  await db.sessionQuestion.updateMany({
    where: { sessionId, id: questionId, openedAt: { not: null }, closedAt: null },
    data: { closedAt: new Date() },
  });
}

async function open(sessionId: string, index: number) {
  const q = await db.sessionQuestion.findUniqueOrThrow({ where: { sessionId_orderIndex: { sessionId, orderIndex: index } } });
  const now = Date.now();
  const deadlineAt = new Date(now + (q.snapshot as Snapshot).timeLimit * 1000);
  return db.sessionQuestion.update({ where: { id: q.id }, data: { openedAt: new Date(now), deadlineAt } });
}

// Starts the game from the lobby, or moves to the next question once the current one is closed.
export async function advance(sessionId: string) {
  const session = await db.gameSession.findUniqueOrThrow({
    where: { id: sessionId },
    include: { questions: true, _count: { select: { participants: { where: { status: "ACTIVE" } } } } },
  });
  if (session.status !== "LOBBY" && session.status !== "RUNNING") return fail("This game cannot continue.");
  if (session.status === "LOBBY" && session._count.participants === 0) return fail("Wait for at least one player.");
  if (session.questions.some((q) => q.openedAt && !q.closedAt)) return fail("Close the current question first.");
  const next = session.currentIndex + 1;
  if (next >= session.questions.length) return (await end(sessionId), null);
  // The currentIndex condition stops a double click from skipping a question.
  const moved = await db.gameSession.updateMany({
    where: { id: sessionId, currentIndex: session.currentIndex, status: session.status },
    data: { currentIndex: next, status: "RUNNING", startedAt: session.startedAt ?? new Date() },
  });
  return moved.count === 1 ? open(sessionId, next) : null;
}

export async function end(sessionId: string) {
  const session = await db.gameSession.findUniqueOrThrow({ where: { id: sessionId } });
  if (session.status === "COMPLETED" || session.status === "CANCELLED") return;
  await closeQuestion(sessionId);
  const status = session.status === "LOBBY" ? "CANCELLED" : "COMPLETED";
  await db.$transaction(async (tx) => {
    const ended = await tx.gameSession.updateMany({
      where: { id: sessionId, status: session.status },
      data: { status, activePin: null, pausedAt: null, endedAt: new Date() },
    });
    if (ended.count !== 1 || status !== "COMPLETED") return;
    const players = await tx.gameParticipant.findMany({ where: { sessionId, status: "ACTIVE" }, orderBy: { joinedAt: "asc" } });
    const answers = await tx.participantAnswer.findMany({ where: { question: { sessionId } } });
    await tx.gameResult.createMany({
      data: standings(players, answers).map((p) => ({ sessionId, participantId: p.id, totalScore: p.score, rank: p.rank })),
    });
  });
}

export async function pause(sessionId: string) {
  await db.gameSession.updateMany({ where: { id: sessionId, status: "RUNNING" }, data: { status: "PAUSED", pausedAt: new Date() } });
}

// The clock is frozen while paused: an open question's deadline moves by the length of the pause.
export async function resume(sessionId: string) {
  await db.$transaction(async (tx) => {
    const session = await tx.gameSession.findUniqueOrThrow({ where: { id: sessionId } });
    if (session.status !== "PAUSED" || !session.pausedAt) return;
    const claimed = await tx.gameSession.updateMany({
      where: { id: sessionId, status: "PAUSED", pausedAt: session.pausedAt },
      data: { status: "RUNNING", pausedAt: null },
    });
    if (claimed.count !== 1) return;
    const q = await tx.sessionQuestion.findFirst({ where: { sessionId, orderIndex: session.currentIndex, closedAt: null } });
    if (q?.deadlineAt) {
      const deadlineAt = new Date(q.deadlineAt.getTime() + Date.now() - session.pausedAt.getTime());
      await tx.sessionQuestion.update({ where: { id: q.id }, data: { deadlineAt } });
    }
  });
}

export async function submitAnswer(token: string, questionId: string, selected: number) {
  const player = await playerForToken(token);
  try {
    await db.$transaction(async (tx) => {
      // Serialise submissions with closeQuestion(): both operations lock this row.
      // If closure wins, the locked read below sees closedAt; if submission wins,
      // the answer is committed before closure can acquire the lock.
      await tx.$queryRaw<Array<{ id: string }>>`
        SELECT "id" FROM "SessionQuestion" WHERE "id" = ${questionId} FOR UPDATE
      `;
      const receivedAt = new Date();
      const q = await tx.sessionQuestion.findFirst({
        where: { id: questionId, sessionId: player.sessionId, session: { status: "RUNNING" } },
      });
      if (!q?.deadlineAt || q.closedAt || receivedAt > q.deadlineAt) return fail("Time is up for this question.");
      const snap = q.snapshot as Snapshot;
      const option = snap.options[selected];
      if (!option) return fail("Choose one of the answers.");
      await tx.participantAnswer.create({
        data: { participantId: player.id, sessionQuestionId: q.id, selected, isCorrect: option.isCorrect, submittedAt: receivedAt,
          responseMs: Math.max(0, snap.timeLimit * 1000 - (q.deadlineAt.getTime() - receivedAt.getTime())),
          awardedPoints: score(option.isCorrect, snap.points, q.deadlineAt.getTime() - receivedAt.getTime(), snap.timeLimit * 1000) },
      });
    });
  } catch (e) {
    if (isDuplicate(e)) return fail("You already answered this question.");
    throw e;
  }
  return player.sessionId;
}

async function load(sessionId: string) {
  const session = await db.gameSession.findUniqueOrThrow({
    where: { id: sessionId },
    include: {
      participants: { where: { status: "ACTIVE" }, orderBy: { joinedAt: "asc" } },
      questions: { orderBy: { orderIndex: "asc" } },
    },
  });
  const current = session.questions[session.currentIndex];
  const answers = current ? await db.participantAnswer.findMany({ where: { sessionQuestionId: current.id } }) : [];
  // Scores count only closed questions, so nobody can infer a correct answer early.
  const scored = await db.participantAnswer.findMany({ where: { question: { sessionId, closedAt: { not: null } } } });
  const board = standings(session.participants, scored);
  let question: LiveQuestion | null = null;
  if (current && (session.status === "RUNNING" || session.status === "PAUSED")) {
    const snap = current.snapshot as Snapshot;
    const now = session.pausedAt?.getTime() ?? Date.now();
    const remainingMs = current.closedAt ? 0 : Math.max(0, (current.deadlineAt?.getTime() ?? 0) - now);
    question = { id: current.id, number: current.orderIndex + 1, prompt: snap.prompt,
      options: snap.options.map((o) => o.text),
      open: session.status === "RUNNING" && !current.closedAt && remainingMs > 0, remainingMs };
    if (current.closedAt) question.reveal = {
      correct: snap.options.findIndex((o) => o.isCorrect), explanation: snap.explanation,
      counts: snap.options.map((_, i) => answers.filter((a) => a.selected === i).length),
    };
  }
  return { session, question, answers, board };
}

// One load per update, shared by every recipient.
export async function views(sessionId: string, connected: Set<string>) {
  const { session, question, answers, board } = await load(sessionId);
  const base = { title: session.title, status: session.status, total: session.questions.length, question };
  const done = session.status === "COMPLETED";
  const visible = done || (session.showLeaderboard && !!question?.reveal);
  const host: HostState = {
    ...base, pin: session.pin, allowLateJoin: session.allowLateJoin, answered: answers.length,
    autoAdvance: session.autoAdvance, showLeaderboard: session.showLeaderboard,
    leaderboard: done ? board : visible ? board.slice(0, 5) : [],
    players: session.participants.map((p) => ({ id: p.id, nickname: p.nickname, avatar: p.avatar, connected: connected.has(p.id) })),
  };
  const players = new Map<string, PlayerState>(session.participants.map((p) => {
    const answer = answers.find((a) => a.participantId === p.id);
    const me = board.find((b) => b.id === p.id)!;
    const playerQuestion = question && {
      id: question.id,
      number: question.number,
      optionCount: question.options.length,
      open: question.open,
      remainingMs: question.remainingMs,
      reveal: question.reveal && { correct: question.reveal.correct, explanation: question.reveal.explanation },
    };
    return [p.id, {
      ...base, question: playerQuestion,
      nickname: p.nickname, avatar: p.avatar, selected: answer?.selected ?? null, score: me.score,
      gained: question?.reveal ? (answer?.awardedPoints ?? 0) : null,
      rank: visible ? me.rank : null, top: visible ? board.slice(0, 5) : [],
    }];
  }));
  return { host, players };
}
