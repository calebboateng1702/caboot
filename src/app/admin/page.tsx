import Link from "next/link";
import { LocalTime } from "@/components/local-time";
import { suspendAction } from "@/features/admin/actions";
import { overview } from "@/features/admin/service";
import { requireAdmin } from "@/features/auth/current-user";

export const metadata = { title: "Administration", robots: { index: false, follow: false } };

export default async function Admin({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin();
  const q = (await searchParams).q?.slice(0, 100) ?? "";
  const { stats, matches, log } = await overview(q);
  const statItems = [
    { label: "Accounts", value: stats.Accounts, icon: "♙", tone: "bg-grape/10 text-grape" },
    { label: "Quizzes", value: stats.Quizzes, icon: "▤", tone: "bg-leaf/10 text-[#14775d]" },
    { label: "Games played", value: stats["Games played"], icon: "✓", tone: "bg-sun/20 text-[#80601e]" },
    { label: "Games open now", value: stats["Games open now"], icon: "◉", tone: "bg-coral/10 text-[#ad3048]" },
  ];

  return (
    <main className="page-shell stack">
      <header className="surface relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 size-56 rounded-full bg-grape/10 blur-3xl" />
        <div className="relative">
          <p className="eyebrow">Platform management</p>
          <h1 className="mt-1 text-3xl sm:text-4xl">Administration</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">Monitor platform activity, manage user access and review recent administrative actions.</p>
          <Link href="/dashboard" className="btn btn-quiet mt-5">← Back to workspace</Link>
        </div>
      </header>

      <section aria-label="Platform overview" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {statItems.map((item) => (
          <article key={item.label} className="stat-card">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-muted">{item.label}</p>
              <span className={`grid size-9 place-items-center rounded-xl ${item.tone}`} aria-hidden="true">{item.icon}</span>
            </div>
            <p className="mt-3 font-display text-3xl font-extrabold tabular-nums">{item.value.toLocaleString()}</p>
          </article>
        ))}
      </section>

      <section className="surface overflow-hidden">
        <div className="border-b border-[var(--caboot-border)] p-5 sm:p-6">
          <p className="eyebrow">User access</p>
          <h2 className="mt-1 text-xl">Accounts</h2>
          <p className="mt-1 text-sm text-muted">Search accounts and suspend or reinstate access where necessary.</p>
          <form action="/admin" method="get" className="mt-4 flex flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor="q">Search by name or email</label>
            <input id="q" name="q" defaultValue={q} placeholder="Search by name or email" className="field min-w-0 flex-1" />
            <button className="btn btn-quiet" type="submit">Search accounts</button>
            {q && <Link href="/admin" className="btn btn-quiet">Clear</Link>}
          </form>
        </div>
        {matches.length ? (
          <ul className="divide-y divide-[var(--caboot-border)]">
            {matches.map((u) => (
              <li key={u.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-grape/10 text-sm font-bold text-grape" aria-hidden="true">{u.displayName.trim().slice(0, 1).toUpperCase()}</span>
                  <div className="min-w-0">
                    <p className="break-words font-semibold">{u.displayName}</p>
                    <p className="break-all text-xs text-muted">{u.email}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                      <span className="capitalize">{u.isPlatformAdmin ? "Platform administrator" : u.role.toLowerCase()}</span>
                      <span aria-hidden="true">·</span>
                      <span className={u.status === "SUSPENDED" ? "font-semibold text-[#ad3048]" : "font-semibold text-[#14775d]"}>{u.status === "SUSPENDED" ? "Suspended" : "Active"}</span>
                    </div>
                  </div>
                </div>
                {!u.isPlatformAdmin && (
                  <form action={suspendAction} className="sm:shrink-0">
                    <input type="hidden" name="userId" value={u.id} />
                    <button name="intent" value={u.status === "SUSPENDED" ? "reinstate" : "suspend"} className="btn btn-quiet min-h-10 w-full px-4 py-2 text-xs sm:w-auto">
                      {u.status === "SUSPENDED" ? "Reinstate account" : "Suspend account"}
                    </button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className="px-6 py-10 text-center">
            <p className="font-semibold">{q ? "No matching accounts" : "No accounts to display"}</p>
            <p className="mt-1 text-sm text-muted">{q ? "Try a different name or email address." : "Accounts will appear here when users register."}</p>
          </div>
        )}
        <div className="border-t border-[var(--caboot-border)] px-5 py-3 text-xs text-muted sm:px-6">Showing up to 25 accounts, ordered by newest registration.</div>
      </section>

      <section className="surface overflow-hidden">
        <div className="border-b border-[var(--caboot-border)] p-5 sm:p-6">
          <p className="eyebrow">Platform oversight</p>
          <h2 className="mt-1 text-xl">Recent admin actions</h2>
          <p className="mt-1 text-sm text-muted">A record of the latest administrative activity.</p>
        </div>
        {log.length ? (
          <ol className="divide-y divide-[var(--caboot-border)]">
            {log.map((entry) => (
              <li key={entry.id} className="flex flex-col gap-1 px-5 py-4 text-sm sm:px-6">
                <p className="font-semibold">{entry.action}</p>
                <p className="break-all text-xs text-muted">Resource: {entry.resourceId} · Actor: {entry.actorId}</p>
                <p className="text-xs text-muted"><LocalTime iso={entry.createdAt.toISOString()} /></p>
              </li>
            ))}
          </ol>
        ) : (
          <p className="px-5 py-8 text-sm text-muted sm:px-6">No administrative actions have been recorded yet.</p>
        )}
      </section>
    </main>
  );
}
