import { requireTeacher } from "@/features/auth/current-user";
import { QuizEditor } from "@/features/quizzes/editor";

export const metadata = { title: "New quiz" };
export default async function CreateQuiz() {
  await requireTeacher();
  return (
    <div className="stack">
      <h1>New quiz</h1>
      <QuizEditor id={null} version={null} status="DRAFT" initial={{ title: "", description: "", questions: [] }} />
    </div>
  );
}
