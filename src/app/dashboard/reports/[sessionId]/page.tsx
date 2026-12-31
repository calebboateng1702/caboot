import { notFound } from "next/navigation";
import Link from "next/link";
import { LocalTime } from "@/components/local-time";
import { requireTeacher } from "@/features/auth/current-user";
import { report } from "@/features/reports/service";

export const metadata = { title: "Game report" };
const secs = (s: number | null) => (s === null ? "Not measured" : s.toFixed(1) + "s");

export default async function GameReport({ params }: { params: Promise<{ sessionId: string }> }) {
  const data = await report((await requireTeacher()).id, (await params).sessionId);
  if (!data) notFound();
  const averageAccuracy = data.questions.length ? Math.round(data.questions.reduce((sum, q) => sum + q.accuracy, 0) / data.questions.length) : 0;
  return (
    <div className="stack min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="eyebrow">Performance report</p><h2 className="mt-1">{data.title}</h2><p className="mt-2 text-sm text-muted"><LocalTime iso={data.endedAt.toISOString()} /> · Hosted by {data.host}</p></div><a href={"/api/sessions/" + data.id + "/export"} className="btn btn-quiet">↓ Download CSV</a></div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3"><div className="stat-card"><p className="text-xs font-semibold text-muted">Players</p><p className="mt-2 font-display text-3xl font-extrabold">{data.players.length}</p></div><div className="stat-card"><p className="text-xs font-semibold text-muted">Questions</p><p className="mt-2 font-display text-3xl font-extrabold">{data.questions.length}</p></div><div className="stat-card col-span-2 sm:col-span-1"><p className="text-xs font-semibold text-muted">Average accuracy</p><p className="mt-2 font-display text-3xl font-extrabold text-grape">{averageAccuracy}%</p></div></div>
      <section className="surface p-5 sm:p-6"><div className="section-heading"><div><p className="eyebrow">Question insights</p><h3 className="mt-1">How the class performed</h3></div></div><div className="mt-5 grid gap-5">{data.questions.map((q) => <article key={q.id} className="border-b border-[var(--caboot-border)] pb-5 last:border-0 last:pb-0"><div className="flex flex-wrap items-start justify-between gap-2"><p className="font-bold">{q.number}. {q.prompt}</p><span className={"pill " + (q.accuracy >= 70 ? "pill-green" : q.accuracy >= 40 ? "pill-yellow" : "pill-purple")}>{q.accuracy}% correct</span></div><div className="mt-3 h-2.5 overflow-hidden rounded-full bg-paper"><div className="h-full rounded-full bg-leaf" style={{ width: q.accuracy + "%" }} /></div><p className="mt-2 text-xs text-muted">{q.answered} answered · Average response time: {secs(q.seconds)}</p></article>)}</div></section>
      <section className="surface overflow-hidden"><div className="border-b border-[var(--caboot-border)] p-5"><p className="eyebrow">Class results</p><h3 className="mt-1">Player leaderboard</h3></div><div className="overflow-x-auto"><table className="w-full min-w-[540px] text-left text-sm"><thead className="bg-paper text-xs uppercase tracking-wider text-muted"><tr>{["Rank","Nickname","Score","Correct","Average time"].map((h)=><th key={h} className="px-4 py-3 font-bold">{h}</th>)}</tr></thead><tbody>{data.players.map((p)=><tr key={p.id} className="border-t border-[var(--caboot-border)]"><td className="px-4 py-3 font-bold">#{p.rank}</td><td className="px-4 py-3 font-semibold">{p.nickname}</td><td className="px-4 py-3">{p.score.toLocaleString()}</td><td className="px-4 py-3">{p.correct} of {data.questions.length}</td><td className="px-4 py-3">{secs(p.seconds)}</td></tr>)}</tbody></table></div></section>
      <Link href="/dashboard/reports" className="self-start text-sm font-semibold text-grape hover:underline">← Back to all reports</Link>
    </div>
  );
}
