import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { registerAction } from "@/features/auth/actions";

export const metadata = { title: "Create account" };
export default function Register() {
  return (
    <div className="stack gap-5">
      <div><p className="eyebrow">Get started</p><h1 className="mt-2 text-3xl sm:text-4xl">Create your CABOOT account.</h1><p className="mt-2 text-sm leading-6 text-muted">A few details and you'll be ready to make learning more interactive.</p></div>
      <AuthForm action={registerAction} submit="Create account" rolePicker fields={[
        { name: "displayName", label: "Your name", autoComplete: "name" },
        { name: "email", label: "Email", type: "email", autoComplete: "email" },
        { name: "password", label: "Password", type: "password", autoComplete: "new-password", hint: "At least 10 characters" },
      ]} />
      <p className="text-sm text-muted">Already have an account? <Link href="/login" className="font-semibold text-grape hover:underline">Sign in</Link></p>
    </div>
  );
}
