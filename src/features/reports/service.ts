import { db } from "@/lib/db";
import type { Snapshot } from "@/features/sessions/service";

export function history(hostId: string) {
  return db.gameSession.findMany({
    where: { hostId, status: "COMPLETED" },
    orderBy: { endedAt: "desc" },
    take: 100,
    include: { _count: { select: { results: true } } },
  });
}

export function ownResults(userId: string) {
  return db.gameResult.findMany({
    where: { participant: { userId } },
    orderBy: { completedAt: "desc" },
    take: 20,
    include: { session: { select: { title: true } } },
  });
}

const average = (values: (number | null)[]) => {
  const known = values.filter((v): v is number => v !== null);
  return known.length ? known.reduce((a, b) => a + b, 0) / known.length / 1000 : null;
};

// Returns null unless this host owns a finished game.
export async function report(hostId: string, sessionId: string) {
  const session = await db.gameSession.findFirst({
    where: { id: sessionId, hostId, status: "COMPLETED" },
    include: {
      host: { select: { displayName: true } },
      questions: { where: { openedAt: { not: null } }, orderBy: { orderIndex: "asc" }, include: { answers: true } },
      results: { orderBy: { rank: "asc" }, include: { participant: { select: { id: true, nickname: true } } } },
    },
  });
  if (!session) return null;
  const ids = new Set(session.results.map((r) => r.participantId));
  const questions = session.questions.map((q) => {
    const answers = q.answers.filter((a) => ids.has(a.participantId)); // leaves out removed players
    const correct = answers.filter((a) => a.isCorrect).length;
    return {
      id: q.id, number: q.orderIndex + 1, prompt: (q.snapshot as Snapshot).prompt, answered: answers.length, correct,
      // Unanswered counts as not correct.
      accuracy: ids.size ? Math.round((correct / ids.size) * 100) : 0,
      seconds: average(answers.map((a) => a.responseMs)),
      answers: new Map(answers.map((a) => [a.participantId, a])),
    };
  });
  const players = session.results.map((r) => {
    const answers = questions.map((q) => q.answers.get(r.participantId));
    return {
      id: r.participantId, nickname: r.participant.nickname, rank: r.rank, score: r.totalScore,
      correct: answers.filter((a) => a?.isCorrect).length,
      answered: answers.filter(Boolean).length,
      seconds: average(answers.map((a) => a?.responseMs ?? null)),
    };
  });
  return { id: session.id, title: session.title, host: session.host.displayName, endedAt: session.endedAt!, questions, players };
}
export type Report = NonNullable<Awaited<ReturnType<typeof report>>>;
