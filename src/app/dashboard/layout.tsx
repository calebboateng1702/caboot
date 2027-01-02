import type { Metadata } from "next";
import Link from "next/link";
import { logoutAction } from "@/features/auth/actions";
import { requireUser } from "@/features/auth/current-user";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const links = [
  { href: "/dashboard", label: "Overview", icon: "⌂" },
  { href: "/dashboard/quizzes", label: "My quizzes", icon: "▤" },
  { href: "/dashboard/settings", label: "Settings", icon: "⚙" },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const initials = user.displayName.trim().split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="page-shell">
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">CABEX Quiz workspace</p>
          <h1 className="mt-1 text-3xl sm:text-4xl">Your quiz workspace</h1>
          <p className="mt-2 text-sm text-muted">Create engaging games and see learning in action.</p>
        </div>
        <div className="flex items-center gap-2 self-start rounded-full border border-[var(--caboot-border)] bg-white/80 px-3 py-2 sm:self-auto">
          {user.avatarUrl ? <img src={user.avatarUrl} alt="" referrerPolicy="no-referrer" className="size-7 rounded-full object-cover" /> : <span className="grid size-7 place-items-center rounded-full bg-grape/10 text-xs font-extrabold text-grape" aria-hidden="true">{initials}</span>}
          <p className="text-xs text-muted">Signed in as <span className="font-semibold text-ink">{user.displayName}</span></p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[232px_minmax(0,1fr)] lg:items-start">
        <aside className="surface-soft p-3 lg:sticky lg:top-24">
          <Link href="/" aria-label="CABEX Quiz home" className="flex items-center border-b border-[var(--caboot-border)] px-3 pb-4 pt-2">
            <img src="/brand/cabex-logo-white.svg" alt="CABEX Quiz" className="h-auto w-full max-w-[172px] object-contain" />
          </Link>
          <div className="flex items-center gap-3 border-b border-[var(--caboot-border)] px-3 pb-4 pt-4">
            {user.avatarUrl ? <img src={user.avatarUrl} alt="" referrerPolicy="no-referrer" className="size-11 shrink-0 rounded-2xl object-cover" /> : <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-grape text-sm font-extrabold text-white shadow-lg shadow-grape/20" aria-hidden="true">{initials}</span>}
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-ink">{user.displayName}</p>
              <p className="text-xs text-muted">{user.role === "TEACHER" ? "Teacher account" : "Student account"}</p>
            </div>
          </div>
          <div className="px-3 pb-1 pt-4"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-muted">Workspace menu</p></div>
          <nav aria-label="Dashboard navigation" className="mt-1 flex gap-1 overflow-x-auto lg:flex-col">
            {user.role === "STUDENT" && (
              <Link href="/join" className="nav-link flex shrink-0 items-center gap-3 whitespace-nowrap">
                <span className="grid size-8 place-items-center rounded-xl bg-paper text-base" aria-hidden="true">▶</span>
                Join a game
              </Link>
            )}
            {links.filter((item) => user.role === "TEACHER" || item.href !== "/dashboard/quizzes").map((item) => (
              <Link key={item.href} href={item.href} className="nav-link flex shrink-0 items-center gap-3 whitespace-nowrap">
                <span className="grid size-8 place-items-center rounded-xl bg-paper text-base" aria-hidden="true">{item.icon}</span>
                {item.label}
              </Link>
            ))}
            {user.isPlatformAdmin && (
              <Link href="/admin" className="nav-link flex shrink-0 items-center gap-3 whitespace-nowrap">
                <span className="grid size-8 place-items-center rounded-xl bg-paper" aria-hidden="true">⚑</span>
                Administration
              </Link>
            )}
          </nav>
          <form action={logoutAction} className="mt-3 border-t border-[var(--caboot-border)] pt-3">
            <button className="nav-link w-full text-left text-[#ad3048] hover:bg-coral/10 hover:text-[#ad3048]">
              <span aria-hidden="true">↗</span><span className="ml-2">Sign out</span>
            </button>
          </form>
        </aside>
        <section className="min-w-0">{children}</section>
      </div>
    </div>
  );
}
