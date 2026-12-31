import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { loginAction } from "@/features/auth/actions";

export const metadata = { title: "Sign in" };
export default async function Login({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
  const { reset } = await searchParams;
  return (
    <div className="stack gap-5">
      <div><p className="eyebrow">Welcome back</p><h1 className="mt-2 text-3xl sm:text-4xl">Sign in to CABEX Quiz.</h1><p className="mt-2 text-sm leading-6 text-muted">Sign in to create, host and join interactive quiz experiences.</p></div>
      {reset && <p role="status" className="notice notice-success">Password changed. Sign in with your new password.</p>}
      <AuthForm action={loginAction} submit="Sign in" fields={[
        { name: "email", label: "Email", type: "email", autoComplete: "email" },
        { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
      ]} />
      <div className="flex flex-wrap justify-between gap-3 text-sm"><Link href="/forgot-password" className="font-semibold text-grape hover:underline">Forgot your password?</Link><Link href="/register" className="font-semibold text-grape hover:underline">Create an account →</Link></div>
    </div>
  );
}
