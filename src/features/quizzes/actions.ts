"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireTeacher } from "@/features/auth/current-user";
import { quizInput } from "./schema";
import * as quizzes from "./service";

export async function saveQuizAction(id: string | null, version: string | null, input: unknown, publish: boolean) {
  const user = await requireTeacher();
  const parsed = quizInput.safeParse(input);
  if (!parsed.success) return { ok: false as const, errors: [parsed.error.issues[0].message] };
  const result = await quizzes.saveQuiz(user.id, id, version, parsed.data, publish === true);
  if (result.ok) revalidatePath("/dashboard", "layout");
  return result;
}

export async function quizListAction(form: FormData) {
  const user = await requireTeacher();
  const id = String(form.get("id"));
  const intent = form.get("intent");
  if (intent === "delete") await quizzes.deleteQuiz(user.id, id);
  else if (intent === "archive" || intent === "restore") await quizzes.setArchived(user.id, id, intent === "archive");
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/quizzes");
}
