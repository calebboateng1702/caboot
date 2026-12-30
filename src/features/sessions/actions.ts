"use server";
import { redirect } from "next/navigation";
import { requireTeacher } from "@/features/auth/current-user";
import { createSession } from "./service";

export async function hostAction(form: FormData) {
  const user = await requireTeacher();
  const session = await createSession(user.id, String(form.get("quizId")));
  redirect(session ? `/host/${session.id}` : "/dashboard/quizzes");
}
