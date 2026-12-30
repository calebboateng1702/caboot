"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/features/auth/current-user";
import { setSuspended } from "./service";

export async function suspendAction(form: FormData) {
  const admin = await requireAdmin();
  await setSuspended(admin.id, String(form.get("userId")), form.get("intent") === "suspend");
  revalidatePath("/admin");
}
