import Link from "next/link";
import { requireTeacher } from "@/features/auth/current-user";
import { quizListAction } from "@/features/quizzes/actions";
import { hostAction } from "@/features/sessions/actions";
import { listQuizzes } from "@/features/quizzes/service";

export const metadata = { title: "Quizzes" };
const GROUPS = [["DRAFT", "Drafts", "pill-yellow"], ["PUBLISHED", "Published", "pill-green"], ["ARCHIVED", "Archived", "pill-purple"]] as const;

export default async function Quizzes() {
  const user = await requireTeacher();
  const quizzes = await listQuizzes(user.id);
  return (
    <div className="stack">
      <div className="section-heading"><div><p className="eyebrow">Your library</p><h2 className="mt-1">My quizzes</h2><p className="mt-2 text-sm text-muted">Create, organise and launch your classroom games.</p></div><Link href="/dashboard/quizzes/create" className="btn self-start">＋ Create quiz</Link></div>
      {quizzes.length === 0 && <div className="surface px-6 py-12 text-center"><span className="mx-auto grid size-14 place-items-center rounded-2xl bg-grape/10 text-2xl text-grape">▤</span><h3 className="mt-4">Your quiz library is empty</h3><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">Start with a topic you are teaching. Add a few questions and turn it into a live challenge.</p><Link href="/dashboard/quizzes/create" className="btn mt-6">Create your first quiz</Link></div>}
      {GROUPS.map(([status, label, tone]) => {
        const group = quizzes.filter((q) => q.status === status);
        if (!group.length) return null;
        return (
          <section key={status} className="stack">
            <div className="flex items-center gap-3"><h3>{label}</h3><span className="pill pill-purple">{group.length}</span></div>
            <div className="grid gap-3 xl:grid-cols-2">
              {group.map((q) => (
                <article key={q.id} className="surface-soft flex min-w-0 flex-col gap-4 p-5">
                  <div className="flex items-start justify-between gap-3"><div className="min-w-0"><Link href={"/dashboard/quizzes/" + q.id} className="break-words text-lg font-bold hover:text-grape">{q.title}</Link><p className="mt-1 text-sm text-muted">{q._count.questions} {q._count.questions === 1 ? "question" : "questions"}</p></div><span className={"pill " + tone}>{label}</span></div>
                  <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-[var(--caboot-border)] pt-4">
                    <Link href={"/dashboard/quizzes/" + q.id} className="btn btn-quiet min-h-10 px-3 py-2 text-xs">Edit quiz</Link>
                    {status === "PUBLISHED" && <form action={hostAction}><input type="hidden" name="quizId" value={q.id} /><button className="btn min-h-10 px-3 py-2 text-xs">▶ Host live</button></form>}
                    <form action={quizListAction}><input type="hidden" name="id" value={q.id} /><button name="intent" value={status === "ARCHIVED" ? "restore" : "archive"} className="rounded-xl px-3 py-2 text-xs font-semibold text-muted hover:bg-paper hover:text-ink">{status === "ARCHIVED" ? "Restore" : "Archive"}</button></form>
                    <details className="relative ml-auto"><summary className="cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold text-muted hover:bg-paper">More</summary><form action={quizListAction} className="absolute right-0 z-10 mt-2 w-44 rounded-xl border border-[var(--caboot-border)] bg-white p-2 shadow-xl"><input type="hidden" name="id" value={q.id} /><button name="intent" value="delete" className="w-full rounded-lg px-3 py-2 text-left text-xs font-semibold text-[#ad3048] hover:bg-coral/10">Delete permanently</button></form></details>
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
