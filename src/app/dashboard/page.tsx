import Link from "next/link";
import { requireUser } from "@/features/auth/current-user";
import { ownResults } from "@/features/reports/service";
import { db } from "@/lib/db";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const user = await requireUser();
  if (user.role !== "TEACHER") {
    const results = await ownResults(user.id);
    return (
      <div className="stack">
        <div className="surface overflow-hidden p-6 sm:p-8">
          <p className="eyebrow">Your progress</p><h2 className="mt-2">Welcome back, {user.displayName}!</h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-muted">Every game is a chance to learn something new. Join a live quiz or revisit your past results.</p>
          <Link href="/join" className="btn mt-6">Join a live game</Link>
        </div>
        <div className="section-heading"><div><p className="eyebrow">Your activity</p><h2 className="mt-1">Recent results</h2></div><span className="pill pill-purple">{results.length} games played</span></div>
        {results.length === 0 ? (
          <div className="surface-soft px-6 py-10 text-center"><span className="mx-auto grid size-14 place-items-center rounded-2xl bg-grape/10 text-2xl text-grape">✦</span><h3 className="mt-4">Your first result is waiting</h3><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">Join a game with a PIN. Once it finishes, your score and position will show up here.</p><Link href="/join" className="btn mt-5">Enter a game PIN</Link></div>
        ) : (
          <div className="grid gap-3">{results.map((r) => <article key={r.id} className="surface-soft flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-bold">{r.session.title}</p><p className="mt-1 text-sm text-muted">Position {r.rank}</p></div><p className="font-display text-2xl font-extrabold text-grape">{r.totalScore.toLocaleString()} <span className="text-xs font-semibold text-muted">points</span></p></article>)}</div>
        )}
      </div>
    );
  }

  const [total, drafts, published, archived] = await Promise.all([
    db.quiz.count({ where: { ownerId: user.id } }),
    db.quiz.count({ where: { ownerId: user.id, status: "DRAFT" } }),
    db.quiz.count({ where: { ownerId: user.id, status: "PUBLISHED" } }),
    db.quiz.count({ where: { ownerId: user.id, status: "ARCHIVED" } }),
  ]);

  return (
    <div className="stack">
      <div className="surface relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-8 -top-16 size-56 rounded-full bg-grape/10 blur-3xl" />
        <p className="eyebrow">Teacher overview</p><h2 className="relative mt-2">Good to see you, {user.displayName}.</h2>
        <p className="relative mt-3 max-w-xl text-sm leading-7 text-muted">Your next lesson can be a little more interactive. Create a quiz, publish it and invite your learners to play.</p>
        <div className="relative mt-6 flex flex-wrap gap-3"><Link href="/dashboard/quizzes/create" className="btn">＋ Create a quiz</Link><Link href="/dashboard/quizzes" className="btn btn-quiet">View all quizzes</Link></div>
      </div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[["All quizzes", total, "bg-grape/10 text-grape"], ["Drafts", drafts, "bg-sun/20 text-[#8a5a00]"], ["Published", published, "bg-leaf/10 text-[#14775d]"], ["Archived", archived, "bg-paper text-muted"]].map(([label, value, tone]) => <div key={String(label)} className="stat-card"><p className="text-xs font-semibold text-muted">{label}</p><p className={"mt-2 font-display text-3xl font-extrabold " + tone}>{value}</p></div>)}
      </div>
      <div className="section-heading"><div><p className="eyebrow">Quick actions</p><h2 className="mt-1">What would you like to do?</h2></div></div>
      <div className="grid gap-3 md:grid-cols-2">
        <Link href="/dashboard/quizzes/create" className="surface-soft group flex items-center gap-4 p-5 hover:-translate-y-0.5 hover:border-grape/30"><span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-grape/10 text-xl text-grape">＋</span><span><span className="block font-bold group-hover:text-grape">Build a new quiz</span><span className="mt-1 block text-sm text-muted">Write questions and set the game pace.</span></span><span className="ml-auto text-xl text-muted">↗</span></Link>
        <Link href="/dashboard/reports" className="surface-soft group flex items-center gap-4 p-5 hover:-translate-y-0.5 hover:border-grape/30"><span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-leaf/10 text-xl text-[#14775d]">▥</span><span><span className="block font-bold group-hover:text-grape">Review performance</span><span className="mt-1 block text-sm text-muted">Explore completed games and learner results.</span></span><span className="ml-auto text-xl text-muted">↗</span></Link>
      </div>
    </div>
  );
}
