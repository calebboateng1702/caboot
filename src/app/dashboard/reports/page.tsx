import Link from "next/link";
import { LocalTime } from "@/components/local-time";
import { requireTeacher } from "@/features/auth/current-user";
import { history } from "@/features/reports/service";

export const metadata = { title: "Reports" };

export default async function Reports() {
  const user = await requireTeacher();
  const games = await history(user.id);
  return (
    <div className="stack">
      <div><p className="eyebrow">Teaching insights</p><h2 className="mt-1">Game reports</h2><p className="mt-2 text-sm leading-6 text-muted">Review completed games, player participation and quiz performance.</p></div>
      <div className="flex flex-wrap gap-3"><div className="stat-card min-w-36"><p className="text-xs font-semibold text-muted">Completed games</p><p className="mt-2 font-display text-3xl font-extrabold">{games.length}</p></div><div className="stat-card min-w-36"><p className="text-xs font-semibold text-muted">Learner entries</p><p className="mt-2 font-display text-3xl font-extrabold text-grape">{games.reduce((sum,g)=>sum+g._count.results,0)}</p></div></div>
      {games.length === 0 ? <div className="surface px-6 py-12 text-center"><span className="mx-auto grid size-14 place-items-center rounded-2xl bg-grape/10 text-2xl text-grape">▥</span><h3 className="mt-4">Your first report is on its way</h3><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">Once you host and complete a game, the class performance summary will appear here.</p><Link href="/dashboard/quizzes" className="btn mt-5">Go to my quizzes</Link></div> : <div className="grid gap-3">{games.map((game)=><article key={game.id} className="surface-soft flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><p className="font-bold">{game.title}</p><p className="mt-1 text-xs text-muted">{game.endedAt ? <LocalTime iso={game.endedAt.toISOString()} /> : "Completion time unavailable"} · {game._count.results} players</p></div><Link href={"/dashboard/reports/" + game.id} className="btn btn-quiet min-h-10 self-start px-4 py-2 text-xs sm:self-center">View report →</Link></article>)}</div>}
    </div>
  );
}
