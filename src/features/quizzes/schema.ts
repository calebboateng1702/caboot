import { z } from "zod";

export const TIME_LIMITS = [5, 10, 20, 30, 45, 60, 90, 120];
export const POINTS = [0, 500, 1000, 2000];

// Drafts may be incomplete, so this checks only shape and size.
export const quizInput = z.object({
  title: z.string().trim().min(1, "Give the quiz a title.").max(120),
  description: z.string().trim().max(500),
  questions: z.array(z.object({
    type: z.enum(["MULTIPLE_CHOICE", "TRUE_FALSE"]),
    prompt: z.string().trim().max(300),
    timeLimit: z.number().refine((v) => TIME_LIMITS.includes(v), "Choose a listed time limit."),
    points: z.number().refine((v) => POINTS.includes(v), "Choose a listed point value."),
    explanation: z.string().trim().max(500),
    options: z.array(z.object({ text: z.string().trim().max(120), isCorrect: z.boolean() })).max(6),
  })).max(100, "A quiz can have up to 100 questions."),
}).transform((quiz) => ({
  ...quiz,
  // The server owns the wording of true/false answers.
  questions: quiz.questions.map((q) => q.type === "TRUE_FALSE"
    ? { ...q, options: ["True", "False"].map((text, i) => ({ text, isCorrect: q.options[i]?.isCorrect ?? false })) }
    : q),
}));

export type QuizDraft = z.input<typeof quizInput>;
export type QuestionDraft = QuizDraft["questions"][number];

export function publishProblems(quiz: QuizDraft): string[] {
  if (quiz.questions.length === 0) return ["Add at least one question."];
  return quiz.questions.flatMap((q, i) => {
    const problems: string[] = [];
    const texts = q.options.map((o) => o.text.trim().toLowerCase());
    if (!q.prompt.trim()) problems.push("write the question");
    if (q.options.length < 2) problems.push("add at least two answers");
    if (texts.some((t) => !t)) problems.push("fill in or remove empty answers");
    else if (new Set(texts).size !== texts.length) problems.push("make each answer different");
    if (q.options.filter((o) => o.isCorrect).length !== 1) problems.push("mark one correct answer");
    return problems.map((p) => `Question ${i + 1}: ${p}.`);
  });
}
