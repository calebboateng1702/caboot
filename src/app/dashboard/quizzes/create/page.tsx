import Link from "next/link";
import { requireTeacher } from "@/features/auth/current-user";
import { QuizEditor } from "@/features/quizzes/editor";

export const metadata = { title: "New quiz" };
export default async function CreateQuiz() {
  await requireTeacher();
  return (
    <div className="stack">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="eyebrow">Quiz studio</p><h1 className="mt-1 text-3xl sm:text-4xl">Create a new quiz</h1><p className="mt-2 max-w-xl text-sm leading-6 text-muted">Build a classroom challenge, add your questions and get it ready for learners.</p></div>
        <Link href="/dashboard/quizzes" className="btn btn-quiet self-start">← Back to quizzes</Link>
      </div>
      <div className="surface-soft flex flex-wrap items-center gap-3 p-4 text-sm text-muted">
        <span className="grid size-9 place-items-center rounded-xl bg-grape/10 font-bold text-grape" aria-hidden="true">1</span>
        <span><strong className="text-ink">Build your quiz</strong><span className="mx-2 text-muted">·</span>Give it a title and add questions. You can save it as a draft before publishing.</span>
      </div>
      <QuizEditor id={null} version={null} status="DRAFT" initial={{ title: "", description: "", questions: [] }} />
    </div>
  );
}
