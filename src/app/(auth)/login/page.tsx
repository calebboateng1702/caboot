import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { loginAction } from "@/features/auth/actions";
import { GoogleSignInButton } from "@/components/google-sign-in-button";

export const metadata = { title: "Sign in" };
export default async function Login({ searchParams }: { searchParams: Promise<{ reset?: string; error?: string }> }) {
  const { reset, error } = await searchParams;
  return (
    <div className="stack gap-5">
      <div><p className="eyebrow">Welcome back</p><h1 className="mt-2 text-3xl sm:text-4xl">Sign in to CABEX Quiz.</h1><p className="mt-2 text-sm leading-6 text-muted">Sign in to create, host and join interactive quiz experiences.</p></div>
      {reset && <p role="status" className="notice notice-success">Password changed. Sign in with your new password.</p>}
      {error && <p role="alert" className="notice notice-error">{error === "google_not_configured" ? "Google sign-in is not configured yet." : error === "account_unavailable" ? "This account is currently unavailable." : "Google sign-in could not be completed. Please try again."}</p>}
      <GoogleSignInButton />
      <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-muted"><span className="h-px flex-1 bg-[var(--caboot-border)]" />or use email<span className="h-px flex-1 bg-[var(--caboot-border)]" /></div>
      <AuthForm action={loginAction} submit="Sign in" fields={[
        { name: "email", label: "Email", type: "email", autoComplete: "email" },
        { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
      ]} />
      <div className="flex flex-wrap justify-between gap-3 text-sm"><Link href="/forgot-password" className="font-semibold text-grape hover:underline">Forgot your password?</Link><Link href="/register" className="font-semibold text-grape hover:underline">Create an account →</Link></div>
    </div>
  );
}
