import Link from "next/link";
import { logoutAction } from "@/features/auth/actions";
import { requireUser } from "@/features/auth/current-user";

const links = [
  { href: "/dashboard", label: "Overview", icon: "⌂" },
  { href: "/dashboard/quizzes", label: "My quizzes", icon: "▤" },
  { href: "/dashboard/reports", label: "Reports", icon: "▥" },
  { href: "/dashboard/settings", label: "Settings", icon: "⚙" },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <div className="page-shell">
      <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="eyebrow">CABEX Quiz workspace</p><h1 className="mt-1 text-3xl sm:text-4xl">Your quiz workspace</h1></div>
        <p className="text-sm text-muted">Signed in as <span className="font-semibold text-ink">{user.displayName}</span></p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)] lg:items-start">
        <aside className="surface-soft p-3 lg:sticky lg:top-24">
          <div className="flex items-center gap-3 border-b border-[var(--caboot-border)] px-3 pb-4 pt-2">
            <span className="grid size-10 place-items-center rounded-xl bg-grape text-sm font-extrabold text-white">{user.displayName.slice(0, 1).toUpperCase()}</span>
            <div className="min-w-0"><p className="truncate text-sm font-bold">{user.displayName}</p><p className="text-xs text-muted">{user.role === "TEACHER" ? "Teacher account" : "Student account"}</p></div>
          </div>
          <nav aria-label="Dashboard navigation" className="mt-3 flex gap-1 overflow-x-auto lg:flex-col">
            {links.map((item) => <Link key={item.href} href={item.href} className="nav-link flex shrink-0 items-center gap-3"><span className="grid size-7 place-items-center rounded-lg bg-paper text-base" aria-hidden="true">{item.icon}</span>{item.label}</Link>)}
            {user.isPlatformAdmin && <Link href="/admin" className="nav-link flex shrink-0 items-center gap-3"><span className="grid size-7 place-items-center rounded-lg bg-paper" aria-hidden="true">⚑</span>Administration</Link>}
          </nav>
          <form action={logoutAction} className="mt-3 border-t border-[var(--caboot-border)] pt-3">
            <button className="nav-link w-full text-left text-[#ad3048] hover:bg-coral/10 hover:text-[#ad3048]">↗ <span className="ml-2">Sign out</span></button>
          </form>
        </aside>
        <section className="min-w-0">{children}</section>
      </div>
    </div>
  );
}
