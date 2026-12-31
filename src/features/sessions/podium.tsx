import type { Standing } from "./scoring";

const MEDALS = ["🥇", "🥈", "🥉"];
const HEIGHTS = ["h-28", "h-20", "h-16"];

export function Podium({ rows, title = "Champions" }: { rows: Standing[]; title?: string }) {
  const winners = rows.filter((p) => p.rank <= 3).sort((a, b) => a.rank - b.rank);
  if (!winners.length) return null;
  const order = [winners.find((p) => p.rank === 2), winners.find((p) => p.rank === 1), winners.find((p) => p.rank === 3)].filter(Boolean) as Standing[];
  return (
    <section aria-label={title} className="caboot-winner-stage stack">
      <div className="text-center"><p className="eyebrow">The winners</p><h2 className="mt-1 text-2xl">{title}</h2></div>
      <div className="caboot-podium-glow mx-auto flex w-full max-w-xl items-end justify-center gap-2 pt-5">
        {order.map((p) => (
          <div key={p.id} className="flex min-w-0 flex-1 flex-col items-center text-center">
            <span className="caboot-medal text-3xl" aria-hidden="true">{MEDALS[p.rank - 1]}</span>
            <strong className="mt-2 max-w-full truncate text-sm"><span className="mr-1 text-xl">{p.avatar ?? "🦊"}</span>{p.nickname}</strong>
            <span className="mt-1 text-xs font-bold text-muted">{p.score.toLocaleString()} pts</span>
            <div className={`mt-3 flex w-full max-w-36 items-center justify-center rounded-t-2xl bg-grape/10 font-display text-2xl font-extrabold text-grape ${HEIGHTS[p.rank - 1]}`}>{p.rank}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
