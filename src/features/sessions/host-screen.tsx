"use client";
import Link from "next/link";
import { Leaderboard } from "./leaderboard";
import type { HostState } from "./types";
import { useGame, useSecondsLeft } from "./use-game";

export function HostScreen({ sessionId, ticket }: { sessionId: string; ticket: string }) {
  const { state, online, error, send } = useGame<HostState>("host:join", () => ({ sessionId, ticket }));
  const seconds = useSecondsLeft(state?.question?.remainingMs, state);
  if (!state) return <p role="status">{error || "Connecting to the game server…"}</p>;
  const q = state.question;
  const over = state.status === "COMPLETED" || state.status === "CANCELLED";
  return (
    <div className="stack">
      <h1>{state.title}</h1>
      {!online && <p role="status" className="notice bg-sun">Reconnecting…</p>}
      {error && <p role="alert" className="notice bg-coral">{error}</p>}
      {over ? (
        <><p>This game has ended.</p><Leaderboard rows={state.leaderboard} title="Final ranking" /><Link href="/dashboard/quizzes" className="underline">Back to quizzes</Link></>
      ) : (
        <>
          <p className="rounded-3xl bg-grape p-6 text-center text-white">Game PIN
            <strong className="block font-display text-6xl tracking-widest">{state.pin}</strong>
          </p>
          {q && (
            <section className="stack">
              <h2>{q.number} of {state.total}: {q.prompt}</h2>
              <ul className="stack">{q.options.map((o, i) => (
                <li key={i} className={`flex justify-between gap-3 rounded-lg border-2 px-4 py-2 ${q.reveal?.correct === i ? "border-ink bg-leaf" : "border-ink/20"}`}>
                  <span>{o}{q.reveal?.correct === i && " (correct)"}</span>
                  {q.reveal && <span>{q.reveal.counts[i]} chose this</span>}
                </li>
              ))}</ul>
              <p role="status">{state.status === "PAUSED" ? "Paused." : q.open ? `${seconds} seconds left.` : "Question closed."} {state.answered} answered.</p>
              {q.reveal?.explanation && <p>{q.reveal.explanation}</p>}
              {q.reveal && <Leaderboard rows={state.leaderboard} title="Leaderboard" />}
            </section>
          )}
          <div className="flex flex-wrap gap-3">
            {state.status === "LOBBY" && <button className="btn" onClick={() => send("host:start")}>Start game</button>}
            {q?.open && <button className="btn" onClick={() => send("host:close-question")}>Close question</button>}
            {state.status === "RUNNING" && <button className="btn btn-quiet" onClick={() => send("host:pause")}>Pause</button>}
            {state.status === "PAUSED" && <button className="btn" onClick={() => send("host:resume")}>Resume</button>}
            {state.status === "RUNNING" && q?.reveal && <button className="btn" onClick={() => send("host:next-question")}>{q.number === state.total ? "Finish game" : "Next question"}</button>}
            <button className="btn btn-quiet" onClick={() => send("host:end")}>{state.status === "LOBBY" ? "Cancel game" : "End game"}</button>
          </div>
          <label className="flex gap-2">
            <input type="checkbox" checked={state.autoAdvance} onChange={(e) => send("host:settings", { autoAdvance: e.target.checked })} />
            Move on automatically, 8 seconds after each question
          </label>
          <label className="flex gap-2">
            <input type="checkbox" checked={state.showLeaderboard} onChange={(e) => send("host:settings", { showLeaderboard: e.target.checked })} />
            Show the leaderboard after each question
          </label>
          <label className="flex gap-2">
            <input type="checkbox" checked={state.allowLateJoin} onChange={(e) => send("host:late-join", { allow: e.target.checked })} />
            Let players join after the game starts
          </label>
        </>
      )}
      <h2>Players: {state.players.length}</h2>
      <ul className="flex flex-wrap gap-2">
        {state.players.map((p) => (
          <li key={p.id} className="rounded-full border-2 border-ink/20 bg-white px-4 py-1">
            {p.nickname}{!p.connected && " (away)"}
            {!over && <button className="ml-3 cursor-pointer underline" aria-label={`Remove ${p.nickname}`} onClick={() => send("host:remove", { participantId: p.id })}>Remove</button>}
          </li>
        ))}
      </ul>
    </div>
  );
}
