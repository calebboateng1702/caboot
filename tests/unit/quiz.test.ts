import { describe, expect, it } from "vitest";
import { publishProblems, quizInput } from "@/features/quizzes/schema";

const question = {
  type: "MULTIPLE_CHOICE" as const, prompt: "2 + 2?", timeLimit: 20, points: 1000, explanation: "",
  options: [{ text: "4", isCorrect: true }, { text: "5", isCorrect: false }],
};
const quiz = { title: "Maths", description: "", questions: [question] };

describe("publishing rules", () => {
  it("accepts a complete quiz", () => expect(publishProblems(quiz)).toEqual([]));
  it("rejects an empty quiz", () => expect(publishProblems({ ...quiz, questions: [] })).toHaveLength(1));
  it("needs exactly one correct answer", () => {
    const q = { ...question, options: question.options.map((o) => ({ ...o, isCorrect: true })) };
    expect(publishProblems({ ...quiz, questions: [q] })).toEqual(["Question 1: mark one correct answer."]);
  });
  it("overrides tampered true/false wording", () => {
    const q = { ...question, type: "TRUE_FALSE" as const };
    expect(quizInput.parse({ ...quiz, questions: [q] }).questions[0].options.map((o) => o.text)).toEqual(["True", "False"]);
  });
});
