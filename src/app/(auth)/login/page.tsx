import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { loginAction } from "@/features/auth/actions";

export const metadata = { title: "Sign in" };
export default async function Login({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
  const { reset } = await searchParams;
  return (
    <>
      <h1>Sign in</h1>
      {reset && <p role="status" className="notice bg-leaf">Password changed. Sign in with the new one.</p>}
      <AuthForm action={loginAction} submit="Sign in" fields={[
        { name: "email", label: "Email", type: "email", autoComplete: "email" },
        { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
      ]} />
      <Link href="/forgot-password" className="underline">Forgot your password?</Link>
      <Link href="/register" className="underline">Create an account</Link>
    </>
  );
}
