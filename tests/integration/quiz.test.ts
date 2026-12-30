import "dotenv/config";
import { afterAll, describe, expect, it } from "vitest";
import * as quizzes from "@/features/quizzes/service";
import { quizInput } from "@/features/quizzes/schema";
import { db } from "@/lib/db";

const stamp = Date.now();
const user = (name: string) => db.user.create({ data: { email: `${name}-${stamp}@example.com`, displayName: name, passwordHash: "x" } });
afterAll(async () => { await db.user.deleteMany({ where: { email: { contains: String(stamp) } } }); await db.$disconnect(); });

describe("quizzes against PostgreSQL", () => {
  it("saves drafts, validates publishing, isolates owners and blocks stale saves", async () => {
    const [a, b] = [await user("a"), await user("b")];
    const empty = quizInput.parse({ title: "Draft", description: "", questions: [] });
    const first = await quizzes.saveQuiz(a.id, null, null, empty, false);
    if (!first.ok) throw new Error("save failed");
    expect((await quizzes.saveQuiz(a.id, first.id, first.version, empty, true)).ok).toBe(false);

    expect(await quizzes.getQuiz(b.id, first.id)).toBeNull();
    expect((await quizzes.saveQuiz(b.id, first.id, first.version, empty, false)).ok).toBe(false);
    await quizzes.deleteQuiz(b.id, first.id);
    expect(await quizzes.getQuiz(a.id, first.id)).not.toBeNull();

    const full = quizInput.parse({ title: "Done", description: "", questions: [{
      type: "TRUE_FALSE", prompt: "Water is wet", timeLimit: 10, points: 500, explanation: "",
      options: [{ text: "", isCorrect: true }, { text: "", isCorrect: false }] }] });
    const published = await quizzes.saveQuiz(a.id, first.id, first.version, full, true);
    expect(published.ok && published.status).toBe("PUBLISHED");
    // old version number
    expect((await quizzes.saveQuiz(a.id, first.id, first.version, full, false)).ok).toBe(false);
    if (published.ok) expect((await quizzes.saveQuiz(a.id, first.id, published.version, empty, false)).ok).toBe(false);
    expect((await quizzes.getQuiz(a.id, first.id))?.draft.questions).toHaveLength(1);
  });
});
