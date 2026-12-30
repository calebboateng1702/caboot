import Link from "next/link";
import { LocalTime } from "@/components/local-time";
import { requireTeacher } from "@/features/auth/current-user";
import { history } from "@/features/reports/service";

export const metadata = { title: "Reports" };

export default async function Reports() {
  const user = await requireTeacher();
  const games = await history(user.id);

  return (
    <div className="stack">
      <h1>Reports</h1>
      <p>Review completed games, player participation and quiz performance.</p>
      {games.length === 0 ? (
        <p>No completed games yet. Reports will appear here after you finish hosting a game.</p>
      ) : (
        <ul className="divide-y-2 divide-ink/10">
          {games.map((game) => (
            <li key={game.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="min-w-0">
                <Link href={`/dashboard/reports/${game.id}`} className="font-semibold underline">
                  {game.title}
                </Link>
                <p>
                  {game.endedAt ? <LocalTime iso={game.endedAt.toISOString()} /> : "Completion time unavailable"}
                  {" · "}
                  Players: {game._count.results}
                </p>
              </div>
              <Link href={`/dashboard/reports/${game.id}`} className="btn btn-quiet">
                View report
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
