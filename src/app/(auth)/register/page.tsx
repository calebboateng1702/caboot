import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { registerAction } from "@/features/auth/actions";

export const metadata = { title: "Create account" };
export default function Register() {
  return (
    <>
      <h1>Create account</h1>
      <AuthForm action={registerAction} submit="Create account" rolePicker fields={[
        { name: "displayName", label: "Your name", autoComplete: "name" },
        { name: "email", label: "Email", type: "email", autoComplete: "email" },
        { name: "password", label: "Password", type: "password", autoComplete: "new-password", hint: "At least 10 characters" },
      ]} />
      <Link href="/login" className="underline">Already have an account? Sign in</Link>
    </>
  );
}
