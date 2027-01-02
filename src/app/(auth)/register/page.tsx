import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { registerAction } from "@/features/auth/actions";
import { GoogleSignInButton } from "@/components/google-sign-in-button";

export const metadata = { title: "Create account" };
export default function Register() {
  return (
    <div className="stack gap-5">
      <div><p className="eyebrow">Get started</p><h1 className="mt-2 text-3xl sm:text-4xl">Create your CABEX Quiz account.</h1><p className="mt-2 text-sm leading-6 text-muted">Create your account and start building more engaging quiz experiences.</p></div>
      <div className="grid gap-2 sm:grid-cols-2">
        <GoogleSignInButton label="Sign up as teacher" role="TEACHER" />
        <GoogleSignInButton label="Sign up as student" role="STUDENT" />
      </div>
      <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-muted"><span className="h-px flex-1 bg-[var(--caboot-border)]" />or register with email<span className="h-px flex-1 bg-[var(--caboot-border)]" /></div>
      <AuthForm action={registerAction} submit="Create account" rolePicker fields={[
        { name: "displayName", label: "Your name", autoComplete: "name" },
        { name: "email", label: "Email", type: "email", autoComplete: "email" },
        { name: "password", label: "Password", type: "password", autoComplete: "new-password", hint: "At least 10 characters" },
      ]} />
      <p className="text-sm text-muted">Already have an account? <Link href="/login" className="font-semibold text-grape hover:underline">Sign in</Link></p>
    </div>
  );
}
