import { AuthForm } from "@/components/auth-form";
import { forgotAction } from "@/features/auth/actions";

export const metadata = { title: "Reset password" };
export default function Forgot() {
  return (
    <>
      <h1>Reset password</h1>
      <AuthForm action={forgotAction} submit="Send reset link" fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }]} />
    </>
  );
}
