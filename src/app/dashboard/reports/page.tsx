import Link from "next/link";
import { LocalTime } from "@/components/local-time";
import { requireTeacher } from "@/features/auth/current-user";
import { history } from "@/features/reports/service";

export const metadata = { title: "Reports" };

export default async function Reports() {
  const user = await requireTeacher();
  const games = await history(user.id);
  const learners = games.reduce((sum, game) => sum + game._count.results, 0);
  return (
    <div className="stack">
      <section className="surface relative overflow-hidden p-6 sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-16 size-52 rounded-full bg-leaf/10 blur-3xl" />
        <div className="relative"><p className="eyebrow">Teaching insights</p><h2 className="mt-1">Game reports</h2><p className="mt-2 max-w-xl text-sm leading-6 text-muted">See how your learners participated and review the results of completed classroom games.</p></div>
      </section>
      <section aria-label="Report summary" className="grid grid-cols-2 gap-3">
        <article className="stat-card"><div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold text-muted">Completed games</p><span className="grid size-9 place-items-center rounded-xl bg-grape/10 text-grape" aria-hidden="true">▥</span></div><p className="mt-3 font-display text-3xl font-extrabold">{games.length}</p><p className="mt-1 text-xs text-muted">Sessions in your history</p></article>
        <article className="stat-card"><div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold text-muted">Learner entries</p><span className="grid size-9 place-items-center rounded-xl bg-leaf/10 text-[#14775d]" aria-hidden="true">♙</span></div><p className="mt-3 font-display text-3xl font-extrabold text-grape">{learners}</p><p className="mt-1 text-xs text-muted">Recorded game results</p></article>
      </section>
      <section className="stack gap-3">
        <div className="section-heading"><div><p className="eyebrow">Your history</p><h3 className="mt-1">Completed games</h3></div></div>
        {games.length === 0 ? (
          <div className="surface px-6 py-12 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-grape/10 text-2xl text-grape" aria-hidden="true">▥</span>
            <h3 className="mt-4">Your first report is on its way</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">Once you host and complete a game, the class performance summary will appear here.</p>
            <Link href="/dashboard/quizzes" className="btn mt-5">Go to my quizzes</Link>
          </div>
        ) : (
          <div className="grid gap-3">{games.map((game) => (
            <article key={game.id} className="surface-soft flex flex-col gap-4 p-5 transition duration-200 hover:border-grape/30 hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-grape/10 text-grape" aria-hidden="true">✓</span>
                <div className="min-w-0"><p className="break-words font-bold">{game.title}</p><p className="mt-1 text-xs text-muted">{game.endedAt ? <LocalTime iso={game.endedAt.toISOString()} /> : "Completion time unavailable"} · {game._count.results} players</p></div>
              </div>
              <Link href={"/dashboard/reports/" + game.id} className="btn btn-quiet min-h-10 self-start px-4 py-2 text-xs sm:self-center">View report →</Link>
            </article>
          ))}</div>
        )}
      </section>
    </div>
  );
}
