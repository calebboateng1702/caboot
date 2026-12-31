// Section 11.1: a correct answer earns 50% to 100% of the points, depending on speed.
export function score(correct: boolean, points: number, remainingMs: number, limitMs: number) {
  if (!correct) return 0;
  const t = Math.min(1, Math.max(0, remainingMs / limitMs));
  return Math.round(points * (0.5 + 0.5 * t));
}

// Equal scores share a rank: 1, 1, 3.
export function standings(players: { id: string; nickname: string; avatar?: string }[], answers: { participantId: string; awardedPoints: number }[]) {
  const totals = new Map<string, number>();
  for (const a of answers) totals.set(a.participantId, (totals.get(a.participantId) ?? 0) + a.awardedPoints);
  const sorted = players
    .map((p) => ({ id: p.id, nickname: p.nickname, avatar: p.avatar, score: totals.get(p.id) ?? 0 }))
    .sort((a, b) => b.score - a.score);
  return sorted.map((p) => ({ ...p, rank: sorted.findIndex((x) => x.score === p.score) + 1 }));
}
export type Standing = ReturnType<typeof standings>[number];
