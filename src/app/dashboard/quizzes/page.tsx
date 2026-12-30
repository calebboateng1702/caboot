import Link from "next/link";
import { requireTeacher } from "@/features/auth/current-user";
import { quizListAction } from "@/features/quizzes/actions";
import { hostAction } from "@/features/sessions/actions";
import { listQuizzes } from "@/features/quizzes/service";

export const metadata = { title: "Quizzes" };
const GROUPS = [["DRAFT", "Drafts"], ["PUBLISHED", "Published"], ["ARCHIVED", "Archived"]] as const;

export default async function Quizzes() {
  const user = await requireTeacher();
  const quizzes = await listQuizzes(user.id);
  return (
    <div className="stack">
      <h1>Quizzes</h1>
      <Link href="/dashboard/quizzes/create" className="btn self-start">Create quiz</Link>
      {quizzes.length === 0 && <p>You have no quizzes yet. Create one to get started.</p>}
      {GROUPS.map(([status, label]) => {
        const group = quizzes.filter((q) => q.status === status);
        if (!group.length) return null;
        return (
          <section key={status} className="stack">
            <h2>{label}</h2>
            <ul className="divide-y-2 divide-ink/10">
              {group.map((q) => (
                <li key={q.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <Link href={`/dashboard/quizzes/${q.id}`} className="font-semibold underline">{q.title}</Link>
                    <p>{q._count.questions} {q._count.questions === 1 ? "question" : "questions"}</p>
                  </div>
                  <div className="flex items-start gap-4">
                    {status === "PUBLISHED" && (
                      <form action={hostAction}>
                        <input type="hidden" name="quizId" value={q.id} />
                        <button className="cursor-pointer font-semibold underline">Host live game</button>
                      </form>
                    )}
                    <form action={quizListAction}>
                      <input type="hidden" name="id" value={q.id} />
                      <button name="intent" value={status === "ARCHIVED" ? "restore" : "archive"} className="cursor-pointer underline">
                        {status === "ARCHIVED" ? "Restore" : "Archive"}
                      </button>
                    </form>
                    <details>
                      <summary className="cursor-pointer underline">Delete</summary>
                      <form action={quizListAction} className="mt-2">
                        <input type="hidden" name="id" value={q.id} />
                        <button name="intent" value="delete" className="btn">Delete permanently</button>
                      </form>
                    </details>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
