import { notFound } from "next/navigation";
import Link from "next/link";
import { requireTeacher } from "@/features/auth/current-user";
import { QuizEditor } from "@/features/quizzes/editor";
import { getQuiz } from "@/features/quizzes/service";

export const metadata = { title: "Edit quiz" };
export default async function EditQuiz({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireTeacher();
  const { id } = await params;
  const quiz = await getQuiz(user.id, id);
  if (!quiz) notFound();
  if (quiz.status === "ARCHIVED") return <div className="surface p-6 sm:p-8"><p className="eyebrow">Archived quiz</p><h2 className="mt-2">{quiz.draft.title}</h2><p className="mt-3 text-sm leading-6 text-muted">This quiz is archived. Restore it from your quiz library before making changes.</p><Link href="/dashboard/quizzes" className="btn btn-quiet mt-6">← Back to my quizzes</Link></div>;
  return <div className="stack"><div><p className="eyebrow">Quiz workspace</p><h2 className="mt-1">Edit quiz</h2><p className="mt-2 text-sm text-muted">Changes are saved to this quiz. Publish when you're ready to host a live game.</p></div><QuizEditor key={id} id={id} version={quiz.version} status={quiz.status} initial={quiz.draft} /></div>;
}
