import { AuthForm } from "@/components/auth-form";
import { resetAction } from "@/features/auth/actions";

export const metadata = { title: "Choose a new password", referrer: "no-referrer" as const };
export default async function Reset({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams;
  return (
    <>
      <h1>Choose a new password</h1>
      <AuthForm action={resetAction} submit="Save new password" hidden={{ token }} fields={[
        { name: "password", label: "New password", type: "password", autoComplete: "new-password", hint: "At least 10 characters" },
      ]} />
    </>
  );
}
