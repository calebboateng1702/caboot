import type { Standing } from "./scoring";

export function Leaderboard({ rows, title }: { rows: Standing[]; title: string }) {
  if (!rows.length) return null;
  return (
    <section className="stack">
      <h2>{title}</h2>
      <ol className="flex flex-col gap-2">
        {rows.map((p) => (
          <li key={p.id} className={`cabex-leaderboard-row flex gap-3 rounded-xl border border-[var(--caboot-border)] px-4 py-3 ${p.rank === 1 ? "bg-[#d9b56d] text-[#101827]" : "bg-paper text-ink"}`}>
            <span className="w-8 font-bold tabular-nums">{p.rank}</span><span className="text-xl" aria-hidden="true">{p.avatar ?? "🦊"}</span>
            <span className="flex-1">{p.nickname}</span>
            <span className="font-semibold">{p.score}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
