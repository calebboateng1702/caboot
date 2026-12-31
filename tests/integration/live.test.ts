import "dotenv/config";
import { afterAll, describe, expect, it } from "vitest";
import { setSuspended } from "@/features/admin/service";
import { toCsv } from "@/features/reports/csv";
import { report } from "@/features/reports/service";
import * as game from "@/features/sessions/service";
import { db } from "@/lib/db";

const email = `host-${Date.now()}@example.com`;
afterAll(async () => { await db.user.deleteMany({ where: { email } }); await db.$disconnect(); });

describe("live game rules against PostgreSQL", () => {
  it("joins, accepts one answer in time, hides keys and frees the PIN", async () => {
    const host = await db.user.create({ data: { email, displayName: "H", passwordHash: "x" } });
    const quiz = await db.quiz.create({ data: { ownerId: host.id, title: "T", status: "PUBLISHED", questions: { create: [0, 1].map((i) => ({
      type: "TRUE_FALSE" as const, prompt: `Q${i}`, orderIndex: i,
      options: { create: [{ text: "True", orderIndex: 0, isCorrect: true }, { text: "False", orderIndex: 1 }] } })) } } });
    expect(await game.createSession("someone-else", quiz.id)).toBeNull();
    const s = (await game.createSession(host.id, quiz.id))!;
    await expect(game.advance(s.id)).rejects.toThrow("at least one player");
    const ama = await game.join(s.pin, "Ama");
    await expect(game.join(s.pin, " ama ")).rejects.toThrow("taken");

    await db.quiz.update({ where: { id: quiz.id }, data: { questions: { deleteMany: {} } } });
    const q = (await game.advance(s.id))!;
    await expect(game.join(s.pin, "Late")).rejects.toThrow("already started");
    await expect(game.advance(s.id)).rejects.toThrow("Close the current");
    const view = await game.views(s.id, new Set());
    expect(view.host.question?.prompt).toBe("Q0"); // host receives the question text
    const playerPayload = JSON.stringify(view.players.get(ama.participantId));
    expect(playerPayload).not.toContain("Q0"); // player device never receives the question text
    expect(playerPayload).not.toContain("True"); // player device only receives answer-pad positions
    expect(playerPayload).not.toContain("isCorrect");
    expect(view.players.get(ama.participantId)?.question?.optionCount).toBe(2);

    await game.submitAnswer(ama.token, q.id, 0);
    await expect(game.submitAnswer(ama.token, q.id, 1)).rejects.toThrow("already answered");
    expect((await game.views(s.id, new Set())).players.get(ama.participantId)?.score).toBe(0); // hidden until closed
    await game.closeQuestion(s.id);
    expect((await game.views(s.id, new Set())).players.get(ama.participantId)?.score).toBeGreaterThan(900);
    const second = (await game.advance(s.id))!;
    await game.pause(s.id);
    await expect(game.submitAnswer(ama.token, second.id, 0)).rejects.toThrow("Time is up");
    await new Promise((r) => setTimeout(r, 50));
    await game.resume(s.id);
    const moved = await db.sessionQuestion.findUniqueOrThrow({ where: { id: second.id } });
    expect(moved.deadlineAt!.getTime() - second.deadlineAt!.getTime()).toBeGreaterThanOrEqual(50);
    await db.sessionQuestion.update({ where: { id: second.id }, data: { deadlineAt: new Date(Date.now() - 1) } });
    await expect(game.submitAnswer(ama.token, second.id, 0)).rejects.toThrow("Time is up");
    await game.end(s.id);
    await game.end(s.id);
    const results = await db.gameResult.findMany({ where: { sessionId: s.id } });
    expect(results).toHaveLength(1);
    expect(results[0].rank).toBe(1);
    await expect(game.join(s.pin, "Kofi")).rejects.toThrow("No game found");

    expect(await report("someone-else", s.id)).toBeNull();
    const data = (await report(host.id, s.id))!;
    expect(data.players[0]).toMatchObject({ correct: 1, answered: 1 });
    expect(data.questions.map((x) => x.accuracy)).toEqual([100, 0]);
    expect(toCsv(data)).toContain('"Ama"');
    
    // Race an answer against closure. The row lock must make the outcome
    // deterministic: either the answer commits before close, or it is rejected.
    const raceQuiz = await db.quiz.create({ data: { ownerId: host.id, title: "Race", status: "PUBLISHED", questions: { create: [{
      type: "TRUE_FALSE", prompt: "Race question", orderIndex: 0,
      options: { create: [{ text: "True", orderIndex: 0, isCorrect: true }, { text: "False", orderIndex: 1 }] },
    }] } } });
    const raceSession = (await game.createSession(host.id, raceQuiz.id))!;
    const racePlayer = await game.join(raceSession.pin, "RacePlayer");
    const raceQuestion = (await game.advance(raceSession.id))!;
    const race = await Promise.allSettled([
      game.submitAnswer(racePlayer.token, raceQuestion.id, 0),
      game.closeQuestion(raceSession.id, raceQuestion.id),
    ]);
    const storedRaceAnswer = await db.participantAnswer.findUnique({
      where: { participantId_sessionQuestionId: { participantId: racePlayer.participantId, sessionQuestionId: raceQuestion.id } },
    });
    const closedRaceQuestion = await db.sessionQuestion.findUniqueOrThrow({ where: { id: raceQuestion.id } });
    expect(closedRaceQuestion.closedAt).not.toBeNull();
    if (race[0].status === "fulfilled") {
      expect(storedRaceAnswer).not.toBeNull();
      expect(storedRaceAnswer!.submittedAt.getTime()).toBeLessThanOrEqual(closedRaceQuestion.closedAt!.getTime());
    } else {
      expect(storedRaceAnswer).toBeNull();
    }

    expect(await setSuspended(host.id, host.id, true)).toBe(false); // not an admin
  });
});
