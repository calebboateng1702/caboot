import { requireUser } from "@/features/auth/current-user";
import { ownResults } from "@/features/reports/service";
import { db } from "@/lib/db";

export const metadata = { title: "Dashboard" };
export default async function Dashboard() {
  const user = await requireUser();
  if (user.role !== "TEACHER") {
    const results = await ownResults(user.id);
    return (
      <div className="stack">
        <h1>Hello, {user.displayName}</h1>
        {results.length === 0 && <p>Join a game while signed in and your result will appear here.</p>}
        <ul className="stack">
          {results.map((r) => <li key={r.id}><strong>{r.session.title}</strong>: position {r.rank}, {r.totalScore} points</li>)}
        </ul>
      </div>
    );
  }
  const count = await db.quiz.count({ where: { ownerId: user.id } });
  return (
    <>
      <h1>Hello, {user.displayName}</h1>
      <p className="mt-4">{count === 0 ? "You have no quizzes yet. Open Quizzes to create one." : `Quizzes: ${count}`}</p>
    </>
  );
}
