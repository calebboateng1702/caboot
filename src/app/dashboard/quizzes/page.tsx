import Link from "next/link";
import { requireTeacher } from "@/features/auth/current-user";
import { quizListAction } from "@/features/quizzes/actions";
import { hostAction } from "@/features/sessions/actions";
import { listQuizzes } from "@/features/quizzes/service";

export const metadata = { title: "Quizzes" };
const GROUPS = [
  { status: "DRAFT", label: "Drafts", tone: "pill-yellow", description: "Quizzes you are still preparing." },
  { status: "PUBLISHED", label: "Published", tone: "pill-green", description: "Ready to launch with your learners." },
  { status: "ARCHIVED", label: "Archived", tone: "pill-purple", description: "Quizzes you have put away for now." },
] as const;

export default async function Quizzes() {
  const user = await requireTeacher();
  const quizzes = await listQuizzes(user.id);
  return (
    <div className="stack">
      <section className="surface relative overflow-hidden p-6 sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-16 size-52 rounded-full bg-grape/10 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="eyebrow">Your library</p><h2 className="mt-1">My quizzes</h2><p className="mt-2 max-w-xl text-sm leading-6 text-muted">Create, organise and launch classroom games from one place.</p></div>
          <Link href="/dashboard/quizzes/create" className="btn self-start">＋ Create quiz</Link>
        </div>
        <div className="relative mt-6 flex flex-wrap gap-2">
          <span className="pill pill-purple">{quizzes.length} total {quizzes.length === 1 ? "quiz" : "quizzes"}</span>
          <span className="pill pill-green">{quizzes.filter((quiz) => quiz.status === "PUBLISHED").length} published</span>
          <span className="pill pill-yellow">{quizzes.filter((quiz) => quiz.status === "DRAFT").length} drafts</span>
        </div>
      </section>

      {quizzes.length === 0 && (
        <div className="surface px-6 py-12 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-grape/10 text-2xl text-grape" aria-hidden="true">▤</span>
          <h3 className="mt-4">Your quiz library is empty</h3>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">Start with a topic you are teaching. Add a few questions and turn it into a live challenge.</p>
          <Link href="/dashboard/quizzes/create" className="btn mt-6">Create your first quiz</Link>
        </div>
      )}

      {GROUPS.map((group) => {
        const items = quizzes.filter((quiz) => quiz.status === group.status);
        if (!items.length) return null;
        return (
          <section key={group.status} className="stack gap-3">
            <div className="section-heading">
              <div><div className="flex items-center gap-3"><h3>{group.label}</h3><span className={"pill " + group.tone}>{items.length}</span></div><p className="mt-1 text-xs text-muted">{group.description}</p></div>
            </div>
            <div className="grid gap-3 xl:grid-cols-2">
              {items.map((quiz) => (
                <article key={quiz.id} className="surface-soft group flex min-w-0 flex-col gap-4 p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
                  <div className="flex items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-grape/10 text-lg text-grape" aria-hidden="true">▦</span>
                    <div className="min-w-0 flex-1">
                      <Link href={"/dashboard/quizzes/" + quiz.id} className="break-words text-base font-bold hover:text-grape">{quiz.title}</Link>
                      <p className="mt-1 text-sm text-muted">{quiz._count.questions} {quiz._count.questions === 1 ? "question" : "questions"}</p>
                    </div>
                    <span className={"pill " + group.tone}>{group.label}</span>
                  </div>
                  <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-[var(--caboot-border)] pt-4">
                    <Link href={"/dashboard/quizzes/" + quiz.id} className="btn btn-quiet min-h-10 px-3 py-2 text-xs">Open quiz</Link>
                    {group.status === "PUBLISHED" && <form action={hostAction}><input type="hidden" name="quizId" value={quiz.id} /><button className="btn min-h-10 px-3 py-2 text-xs">▶ Host live</button></form>}
                    <form action={quizListAction}><input type="hidden" name="id" value={quiz.id} /><button name="intent" value={group.status === "ARCHIVED" ? "restore" : "archive"} className="rounded-xl px-3 py-2 text-xs font-semibold text-muted hover:bg-paper hover:text-ink">{group.status === "ARCHIVED" ? "Restore" : "Archive"}</button></form>
                    <details className="relative ml-auto">
                      <summary className="cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold text-muted hover:bg-paper">More</summary>
                      <form action={quizListAction} className="absolute right-0 z-10 mt-2 w-44 rounded-xl border border-[var(--caboot-border)] bg-white p-2 shadow-xl"><input type="hidden" name="id" value={quiz.id} /><button name="intent" value="delete" className="w-full rounded-lg px-3 py-2 text-left text-xs font-semibold text-[#ad3048] hover:bg-coral/10">Delete permanently</button></form>
                    </details>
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
