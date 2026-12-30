import type { z } from "zod";
import { db } from "@/lib/db";
import { publishProblems, type quizInput, type QuizDraft } from "./schema";

type Clean = z.output<typeof quizInput>;
export type SaveResult =
  | { ok: true; id: string; version: string; status: "DRAFT" | "PUBLISHED" | "ARCHIVED" }
  | { ok: false; errors: string[] };

const rows = (quiz: Clean) => quiz.questions.map(({ options, explanation, ...q }, orderIndex) => ({
  ...q, orderIndex, explanation: explanation || null,
  options: { create: options.map((o, i) => ({ ...o, orderIndex: i })) },
}));

// Every function takes ownerId, so one teacher can never reach another's quiz.
export async function saveQuiz(
  ownerId: string, id: string | null, version: string | null, quiz: Clean, publish: boolean,
): Promise<SaveResult> {
  const existing = id ? await db.quiz.findFirst({ where: { id, ownerId } }) : null;
  if (id && !existing) return { ok: false, errors: ["Quiz not found."] };
  if (existing?.status === "ARCHIVED") return { ok: false, errors: ["Restore this quiz before editing it."] };

  const status = publish || existing?.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT";
  if (status === "PUBLISHED") {
    const errors = publishProblems(quiz);
    if (errors.length) return { ok: false, errors };
  }
  const data = { title: quiz.title, description: quiz.description || null, status } as const;

  const saved = await db.$transaction(async (tx) => {
    if (!existing) return tx.quiz.create({ data: { ...data, ownerId, questions: { create: rows(quiz) } } });
    // Refuses to overwrite changes made in another tab since this one loaded.
    const claimed = await tx.quiz.updateMany({
      where: { id: existing.id, ownerId, updatedAt: new Date(version ?? 0) },
      data: { ...data, updatedAt: new Date() },
    });
    if (claimed.count !== 1) return null;
    await tx.question.deleteMany({ where: { quizId: existing.id } });
    return tx.quiz.update({ where: { id: existing.id }, data: { questions: { create: rows(quiz) } } });
  });

  if (!saved) return { ok: false, errors: ["This quiz changed somewhere else. Copy your edits, then reload."] };
  return { ok: true, id: saved.id, version: saved.updatedAt.toISOString(), status };
}

export function listQuizzes(ownerId: string) {
  return db.quiz.findMany({
    where: { ownerId },
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { questions: true } } },
  });
}

export async function getQuiz(ownerId: string, id: string) {
  const quiz = await db.quiz.findFirst({
    where: { id, ownerId },
    include: { questions: { orderBy: { orderIndex: "asc" }, include: { options: { orderBy: { orderIndex: "asc" } } } } },
  });
  if (!quiz) return null;
  const draft: QuizDraft = {
    title: quiz.title,
    description: quiz.description ?? "",
    questions: quiz.questions.map((q) => ({
      type: q.type, prompt: q.prompt, timeLimit: q.timeLimit, points: q.points, explanation: q.explanation ?? "",
      options: q.options.map((o) => ({ text: o.text, isCorrect: o.isCorrect })),
    })),
  };
  return { draft, status: quiz.status, version: quiz.updatedAt.toISOString() };
}

// A restored quiz comes back as a draft so it is checked again before hosting.
export async function setArchived(ownerId: string, id: string, archived: boolean) {
  await db.quiz.updateMany({ where: { id, ownerId }, data: { status: archived ? "ARCHIVED" : "DRAFT" } });
}

export async function deleteQuiz(ownerId: string, id: string) {
  await db.quiz.deleteMany({ where: { id, ownerId } });
}
