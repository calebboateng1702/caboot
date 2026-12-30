import "server-only";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { userForToken } from "./service";

export const COOKIE = "caboot_session";

export async function currentUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  return token ? userForToken(token) : null;
}

// Call this in every protected page and action, not only in layouts.
export async function requireUser() {
  return (await currentUser()) ?? redirect("/login");
}

export async function requireTeacher() {
  const user = await requireUser();
  return user.role === "TEACHER" ? user : notFound();
}

export async function requireAdmin() {
  const user = await requireUser();
  return user.isPlatformAdmin ? user : notFound();
}
