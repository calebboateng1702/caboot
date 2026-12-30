import { notFound } from "next/navigation";
import { LocalTime } from "@/components/local-time";
import { requireTeacher } from "@/features/auth/current-user";
import { report } from "@/features/reports/service";

export const metadata = { title: "Game report" };
const secs = (s: number | null) => (s === null ? "Not measured" : `${s.toFixed(1)}s`);

export default async function GameReport({ params }: { params: Promise<{ sessionId: string }> }) {
  const data = await report((await requireTeacher()).id, (await params).sessionId);
  if (!data) notFound();
  return (
    <div className="stack min-w-0">
      <h1>{data.title}</h1>
      <p><LocalTime iso={data.endedAt.toISOString()} />. Hosted by {data.host}. Players: {data.players.length}</p>
      <a href={`/api/sessions/${data.id}/export`} className="btn self-start">Download CSV</a>
      <h2>Questions</h2>
      <ul className="stack">
        {data.questions.map((q) => (
          <li key={q.id}>
            <p className="font-semibold">{q.number}. {q.prompt}</p>
            <p>{q.accuracy}% correct. {q.answered} answered. Average time: {secs(q.seconds)}</p>
            <div aria-hidden className="mt-1 h-3 rounded bg-ink/10"><div className="h-3 rounded bg-leaf" style={{ width: `${q.accuracy}%` }} /></div>
          </li>
        ))}
      </ul>
      <h2>Players</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left whitespace-nowrap">
          <thead><tr>{["Rank", "Nickname", "Score", "Correct", "Average time"].map((h) => <th key={h} className="py-2 pr-4">{h}</th>)}</tr></thead>
          <tbody>
            {data.players.map((p) => (
              <tr key={p.id} className="border-t-2 border-ink/10">
                <td className="py-2 pr-4">{p.rank}</td><td className="pr-4">{p.nickname}</td><td className="pr-4">{p.score}</td>
                <td className="pr-4">{p.correct} of {data.questions.length}</td><td>{secs(p.seconds)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
