import Link from "next/link";
import { LocalTime } from "@/components/local-time";
import { requireTeacher } from "@/features/auth/current-user";
import { history } from "@/features/reports/service";

export const metadata = { title: "Reports" };
export default async function Reports() {
  const games = await history((await requireTeacher()).id);
  return (
    <div className="stack">
      <h1>Reports</h1>
      {games.length === 0 && <p>Reports appear after you have finished hosting a game.</p>}
      <ul className="divide-y-2 divide-ink/10">
        {games.map((g) => (
          <li key={g.id} className="py-3">
            <Link href={`/dashboard/reports/${g.id}`} className="font-semibold underline">{g.title}</Link>
            <p><LocalTime iso={g.endedAt!.toISOString()} />. Players: {g._count.results}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
