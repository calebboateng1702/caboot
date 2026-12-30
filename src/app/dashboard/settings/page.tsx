import { AuthForm } from "@/components/auth-form";
import { profileAction } from "@/features/auth/actions";
import { requireUser } from "@/features/auth/current-user";

export const metadata = { title: "Settings" };
export default async function Settings() {
  const user = await requireUser();
  return (
    <div className="max-w-sm stack">
      <h1>Settings</h1>
      <p>Signed in as {user.email}</p>
      <AuthForm action={profileAction} submit="Save profile" fields={[{ name: "displayName", label: "Your name", defaultValue: user.displayName }]} />
    </div>
  );
}
