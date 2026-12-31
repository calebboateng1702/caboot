import type { Standing } from "./scoring";

export function Leaderboard({ rows, title }: { rows: Standing[]; title: string }) {
  if (!rows.length) return null;
  return (
    <section className="stack">
      <h2>{title}</h2>
      <ol className="flex flex-col gap-2">
        {rows.map((p) => (
          <li key={p.id} className={`caboot-leaderboard-row flex gap-3 rounded-lg px-4 py-2 ${p.rank === 1 ? "bg-sun" : "bg-white"}`}>
            <span className="w-8 font-bold tabular-nums">{p.rank}</span><span className="text-xl" aria-hidden="true">{p.avatar ?? "🦊"}</span>
            <span className="flex-1">{p.nickname}</span>
            <span className="font-semibold">{p.score}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
