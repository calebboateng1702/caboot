import { describe, expect, it } from "vitest";
import { score, standings } from "@/features/sessions/scoring";

describe("scoring", () => {
  it("weights correct answers by speed", () => {
    expect([score(true, 1000, 20000, 20000), score(true, 1000, 10000, 20000), score(true, 1000, 0, 20000)]).toEqual([1000, 750, 500]);
    expect(score(false, 1000, 20000, 20000)).toBe(0);
  });
  it("shares ranks on ties", () => {
    const players = ["a", "b", "c"].map((id) => ({ id, nickname: id }));
    const answers = [{ participantId: "a", awardedPoints: 5 }, { participantId: "b", awardedPoints: 5 }];
    expect(standings(players, answers).map((p) => p.rank)).toEqual([1, 1, 3]);
  });
});
