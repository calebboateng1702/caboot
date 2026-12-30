import { z } from "zod";

const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.").max(254));
const password = z
  .string()
  .min(10, "Use at least 10 characters.")
  // bcrypt ignores everything after 72 bytes
  .refine((v) => new TextEncoder().encode(v).length <= 72, "Use a shorter password.");
const displayName = z.string().trim().min(2, "Enter at least 2 characters.").max(40, "Use 40 characters or fewer.");

export const registerSchema = z.object({ email, password, displayName, role: z.enum(["TEACHER", "STUDENT"]) });
export const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password.").max(200) });
export const emailSchema = z.object({ email });
export const resetSchema = z.object({ token: z.string().min(1), password });
export const profileSchema = z.object({ displayName });
