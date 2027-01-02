import Link from "next/link";
import { requireUser } from "@/features/auth/current-user";
import { ownResults } from "@/features/reports/service";
import { db } from "@/lib/db";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const user = await requireUser();

  if (user.role !== "TEACHER") {
    const results = await ownResults(user.id);
    const bestScore = results.length ? Math.max(...results.map((result) => result.totalScore)) : 0;
    const bestRank = results.length ? Math.min(...results.map((result) => result.rank)) : null;

    return (
      <div className="stack">
        <section className="surface relative overflow-hidden p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-10 -top-16 size-52 rounded-full bg-grape/10 blur-3xl" />
          <p className="eyebrow">Your learning space</p>
          <h2 className="relative mt-2">Welcome back, {user.displayName}.</h2>
          <p className="relative mt-3 max-w-xl text-sm leading-7 text-muted">Every game is a chance to learn something new. Join a live quiz, challenge yourself and track your progress here.</p>
          <Link href="/join" className="btn mt-6">Join a live game <span aria-hidden="true">↗</span></Link>
        </section>

        <section aria-label="Your learning statistics" className="grid grid-cols-2 gap-3 xl:grid-cols-3">
          <article className="stat-card">
            <p className="text-sm font-semibold text-muted">Games completed</p>
            <p className="mt-3 font-display text-3xl font-extrabold">{results.length}</p>
            <p className="mt-1 text-xs text-muted">Your recorded results</p>
          </article>
          <article className="stat-card">
            <p className="text-sm font-semibold text-muted">Best score</p>
            <p className="mt-3 font-display text-3xl font-extrabold text-grape">{bestScore.toLocaleString()}</p>
            <p className="mt-1 text-xs text-muted">Points in one game</p>
          </article>
          <article className="stat-card col-span-2 xl:col-span-1">
            <p className="text-sm font-semibold text-muted">Best position</p>
            <p className="mt-3 font-display text-3xl font-extrabold">{bestRank === null ? "—" : "#" + bestRank}</p>
            <p className="mt-1 text-xs text-muted">Highest leaderboard finish</p>
          </article>
        </section>

        <section className="stack gap-3">
          <div className="section-heading">
            <div><p className="eyebrow">Your activity</p><h2 className="mt-1">Recent results</h2></div>
            <span className="pill pill-purple">{results.length} games played</span>
          </div>
          {results.length === 0 ? (
            <div className="surface-soft px-6 py-12 text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-grape/10 text-2xl text-grape" aria-hidden="true">✦</span>
              <h3 className="mt-4">Your first result is waiting</h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">Join a game with a PIN. Once it finishes, your score and position will show up here.</p>
              <Link href="/join" className="btn mt-5">Enter a game PIN</Link>
            </div>
          ) : (
            <div className="grid gap-3">{results.map((result) => (
              <article key={result.id} className="surface-soft flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="break-words font-bold">{result.session.title}</p>
                  <p className="mt-1 text-sm text-muted">Completed {result.completedAt.toLocaleDateString()} · Position #{result.rank}</p>
                </div>
                <p className="font-display text-2xl font-extrabold text-grape">{result.totalScore.toLocaleString()} <span className="text-xs font-semibold text-muted">points</span></p>
              </article>
            ))}</div>
          )}
        </section>
      </div>
    );
  }

  const [total, drafts, published, archived] = await Promise.all([
    db.quiz.count({ where: { ownerId: user.id } }),
    db.quiz.count({ where: { ownerId: user.id, status: "DRAFT" } }),
    db.quiz.count({ where: { ownerId: user.id, status: "PUBLISHED" } }),
    db.quiz.count({ where: { ownerId: user.id, status: "ARCHIVED" } }),
  ]);

  const stats = [
    { label: "All quizzes", value: total, icon: "▦", tone: "bg-grape/10 text-grape", detail: "In your library" },
    { label: "Drafts", value: drafts, icon: "✎", tone: "bg-sun/20 text-[#8a5a00]", detail: "Still in progress" },
    { label: "Published", value: published, icon: "◉", tone: "bg-leaf/10 text-[#14775d]", detail: "Ready to play" },
    { label: "Archived", value: archived, icon: "▤", tone: "bg-paper text-muted", detail: "Past quizzes" },
  ];

  return (
    <div className="stack">
      <section className="surface relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-20 size-64 rounded-full bg-grape/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">Teacher overview</p>
            <h2 className="mt-2">Good to see you, {user.displayName}.</h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-muted">Your next lesson can be a little more interactive. Create a quiz, publish it and invite your learners to play.</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link href="/dashboard/quizzes/create" className="btn">＋ Create a quiz</Link>
            <Link href="/dashboard/quizzes" className="btn btn-quiet">View all quizzes</Link>
          </div>
        </div>
      </section>

      <section aria-label="Quiz library summary" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((stat) => (
          <article key={stat.label} className="stat-card group relative overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-muted">{stat.label}</p>
              <span className={"grid size-9 place-items-center rounded-xl text-lg " + stat.tone} aria-hidden="true">{stat.icon}</span>
            </div>
            <p className="mt-4 font-display text-4xl font-extrabold tracking-tight text-ink">{stat.value}</p>
            <p className="mt-1 text-xs text-muted">{stat.detail}</p>
          </article>
        ))}
      </section>

      <section className="stack gap-3">
        <div className="section-heading"><div><p className="eyebrow">Quick actions</p><h2 className="mt-1">Make your next move</h2></div></div>
        <div className="grid gap-3 md:grid-cols-2">
          <Link href="/dashboard/quizzes/create" className="surface-soft group flex items-center gap-4 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-grape/40 hover:shadow-lg">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-grape/10 text-xl text-grape" aria-hidden="true">＋</span>
            <span className="min-w-0"><span className="block font-bold group-hover:text-grape">Build a new quiz</span><span className="mt-1 block text-sm leading-6 text-muted">Write questions, import notes and set the game pace.</span></span>
            <span className="ml-auto text-xl text-muted transition-transform group-hover:translate-x-1" aria-hidden="true">↗</span>
          </Link>
          <Link href="/dashboard/reports" className="surface-soft group flex items-center gap-4 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-leaf/40 hover:shadow-lg">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-leaf/10 text-xl text-[#14775d]" aria-hidden="true">▥</span>
            <span className="min-w-0"><span className="block font-bold group-hover:text-grape">Review performance</span><span className="mt-1 block text-sm leading-6 text-muted">Explore completed games and learner results.</span></span>
            <span className="ml-auto text-xl text-muted transition-transform group-hover:translate-x-1" aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
