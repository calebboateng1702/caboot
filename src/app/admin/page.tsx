import { LocalTime } from "@/components/local-time";
import { suspendAction } from "@/features/admin/actions";
import { overview } from "@/features/admin/service";
import { requireAdmin } from "@/features/auth/current-user";

export const metadata = { title: "Admin" };
export default async function Admin({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin();
  const q = (await searchParams).q?.slice(0, 100) ?? "";
  const { stats, matches, log } = await overview(q);
  return (
    <div className="stack">
      <h1>Admin</h1>
      <dl className="flex flex-wrap gap-8">
        {Object.entries(stats).map(([k, v]) => <div key={k}><dt>{k}</dt><dd className="font-display text-3xl font-extrabold">{v}</dd></div>)}
      </dl>
      <h2>Accounts</h2>
      <form className="field"><label htmlFor="q">Search by name or email</label>
        <input id="q" name="q" defaultValue={q} />
      </form>
      <ul className="divide-y-2 divide-ink/10">
        {matches.map((u) => (
          <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="min-w-0 break-words">
              <p className="font-semibold">{u.displayName}{u.status === "SUSPENDED" && " (suspended)"}</p>
              <p>{u.email}, {u.isPlatformAdmin ? "administrator" : u.role.toLowerCase()}</p>
            </div>
            {!u.isPlatformAdmin && (
              <form action={suspendAction}>
                <input type="hidden" name="userId" value={u.id} />
                <button name="intent" value={u.status === "SUSPENDED" ? "reinstate" : "suspend"} className="btn btn-quiet">
                  {u.status === "SUSPENDED" ? "Reinstate" : "Suspend"}
                </button>
              </form>
            )}
          </li>
        ))}
      </ul>
      <h2>Recent admin actions</h2>
      <ul>{log.map((l) => <li key={l.id}><LocalTime iso={l.createdAt.toISOString()} />: {l.action} on {l.resourceId} by {l.actorId}</li>)}</ul>
    </div>
  );
}
