import { AuthForm } from "@/components/auth-form";
import { profileAction } from "@/features/auth/actions";
import { requireUser } from "@/features/auth/current-user";

export const metadata = { title: "Settings" };
export default async function Settings() {
  const user = await requireUser();
  return (
    <div className="stack max-w-2xl">
      <div><p className="eyebrow">Account preferences</p><h2 className="mt-1">Settings</h2><p className="mt-2 text-sm text-muted">Manage the profile details shown across your CABEX Quiz workspace.</p></div>
      <section className="surface p-5 sm:p-7"><div className="mb-5 flex items-center gap-3 border-b border-[var(--caboot-border)] pb-5">{user.avatarUrl ? <img src={user.avatarUrl} alt="" referrerPolicy="no-referrer" className="size-12 rounded-2xl object-cover" /> : <span className="grid size-12 place-items-center rounded-2xl bg-grape/10 font-display text-xl font-extrabold text-grape">{user.displayName.slice(0,1).toUpperCase()}</span>}<div><p className="font-bold">{user.displayName}</p><p className="text-sm text-muted">{user.email}</p></div></div><p className="mb-4 text-xs font-bold uppercase tracking-wider text-muted">Profile information</p><AuthForm action={profileAction} submit="Save profile" fields={[{ name: "displayName", label: "Your name", defaultValue: user.displayName, autoComplete: "name" }]} /></section>
    </div>
  );
}
