import { notFound } from "next/navigation";
import { requireTeacher } from "@/features/auth/current-user";
import { QuizEditor } from "@/features/quizzes/editor";
import { getQuiz } from "@/features/quizzes/service";

export const metadata = { title: "Edit quiz" };
export default async function EditQuiz({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireTeacher();
  const { id } = await params;
  const quiz = await getQuiz(user.id, id);
  if (!quiz) notFound();
  if (quiz.status === "ARCHIVED")
    return <><h1>{quiz.draft.title}</h1><p className="mt-4">This quiz is archived. Restore it from your quiz list to edit it.</p></>;
  return (
    <div className="stack">
      <h1>Edit quiz</h1>
      <QuizEditor key={id} id={id} version={quiz.version} status={quiz.status} initial={quiz.draft} />
    </div>
  );
}
