"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { z } from "zod";
import { db } from "@/lib/db";
import { allow } from "@/lib/rate-limit";
import { sendPasswordResetEmail } from "@/lib/email";
import * as auth from "./service";
import { COOKIE, requireUser } from "./current-user";
import { emailSchema, loginSchema, profileSchema, registerSchema, resetSchema } from "./validation";

export type FormState = { error?: string; message?: string; values?: Record<string, string> };

function read<T extends z.ZodType>(schema: T, form: FormData) {
  const raw = Object.fromEntries(form) as Record<string, string>;
  const values = { email: raw.email ?? "", displayName: raw.displayName ?? "" };
  const result = schema.safeParse(raw);
  return result.success
    ? { ok: true as const, data: result.data as z.output<T>, values }
    : { ok: false as const, state: { error: result.error.issues[0].message, values } };
}

async function limited(action: string, limit: number) {
  // x-forwarded-for is only trustworthy behind a proxy that overwrites it.
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  return !allow(`${action}:${ip}`, limit, 15 * 60 * 1000);
}
const TOO_MANY = "Too many attempts. Wait 15 minutes and try again.";

async function signIn(userId: string) {
  (await cookies()).set(COOKIE, await auth.createSession(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: auth.SESSION_MS / 1000,
  });
}

export async function registerAction(_: FormState, form: FormData): Promise<FormState> {
  if (await limited("register", 100)) return { error: TOO_MANY };
  const input = read(registerSchema, form);
  if (!input.ok) return input.state;
  const user = await auth.register(input.data);
  if (!user) return { error: "That email already has an account. Sign in instead.", values: input.values };
  await signIn(user.id);
  redirect("/dashboard");
}

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  if (await limited(`login:${String(form.get("email")).trim().toLowerCase()}`, 10)) return { error: TOO_MANY };
  const input = read(loginSchema, form);
  if (!input.ok) return input.state;
  const user = await auth.verifyLogin(input.data.email, input.data.password);
  if (!user) return { error: "Email or password is incorrect.", values: input.values };
  await signIn(user.id);
  redirect("/dashboard");
}

export async function logoutAction() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) await auth.endSession(token);
  store.delete(COOKIE);
  redirect("/");
}

export async function forgotAction(_: FormState, form: FormData): Promise<FormState> {
  if (await limited("forgot", 5)) return { error: TOO_MANY };
  const input = read(emailSchema, form);
  if (!input.ok) return input.state;

  const token = await auth.createResetToken(input.data.email);
  if (token) {
    const baseUrl = process.env.APP_URL;
    if (!baseUrl) {
      console.error("APP_URL is missing; password reset email was not sent.");
    } else {
      const resetUrl = new URL(`/reset-password?token=${encodeURIComponent(token)}`, baseUrl).toString();
      try {
        await sendPasswordResetEmail(input.data.email, resetUrl);
      } catch (error) {
        // Keep the response generic so account existence is not disclosed.
        console.error("Unable to send password reset email through Brevo.", error);
      }
    }
  }
  return { message: "If that email has an account, a reset link is on its way." };
}

export async function resetAction(_: FormState, form: FormData): Promise<FormState> {
  if (await limited("reset", 10)) return { error: TOO_MANY };
  const input = read(resetSchema, form);
  if (!input.ok) return input.state;
  if (!(await auth.resetPassword(input.data.token, input.data.password)))
    return { error: "This reset link has expired or was already used. Request a new one." };
  redirect("/login?reset=1");
}

export async function profileAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const input = read(profileSchema, form);
  if (!input.ok) return input.state;
  await db.user.update({ where: { id: user.id }, data: { displayName: input.data.displayName } });
  revalidatePath("/dashboard", "layout");
  return { message: "Profile saved.", values: input.values };
}
