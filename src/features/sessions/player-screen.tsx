"use client";
import { Leaderboard } from "./leaderboard";
import type { PlayerState } from "./types";
import { useGame, useSecondsLeft } from "./use-game";

const COLOURS = ["bg-grape text-white", "bg-sun", "bg-leaf", "bg-coral", "bg-white border-2 border-ink", "bg-ink text-white"];

export function PlayerScreen({ participantId }: { participantId: string }) {
  const { state, online, error, removed, send } = useGame<PlayerState>("participant:reconnect", () => {
    const token = localStorage.getItem(`caboot:${participantId}`);
    return token ? { token } : null;
  });
  const seconds = useSecondsLeft(state?.question?.remainingMs, state);
  if (removed) return <p role="alert">The host removed you from this game.</p>;
  if (!state) return <p role="status">{error || "Connecting to the game…"}</p>;
  const q = state.question;
  return (
    <div className="stack">
      <p className="flex justify-between font-semibold"><span>{state.nickname}</span><span>{state.score} points</span></p>
      {!online && <p role="status" className="notice bg-sun">Reconnecting…</p>}
      {error && <p role="alert" className="notice bg-coral">{error}</p>}
      {state.status === "LOBBY" && <><h1>You're in</h1><p>Waiting for the host to start.</p><p>Correct answers score between half and all of the points. Faster answers score more.</p></>}
      {state.status === "COMPLETED" && <><h1>Game over</h1><p>You finished {state.title} in position {state.rank} with {state.score} points.</p><Leaderboard rows={state.top} title="Top players" /></>}
      {state.status === "CANCELLED" && <h1>The host cancelled this game</h1>}
      {q && (
        <>
          <h2>{q.number} of {state.total}: {q.prompt}</h2>
          <p>{state.status === "PAUSED" ? "Paused by the host" : q.open ? `${seconds} seconds left` : "Question closed"}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {q.options.map((o, i) => (
              <button key={i} aria-pressed={state.selected === i} disabled={!q.open || !online || state.selected !== null}
                onClick={() => send("answer:submit", { questionId: q.id, selected: i })}
                className={`min-h-20 rounded-xl p-4 text-lg font-semibold ${COLOURS[i]} ${(q.reveal ? q.reveal.correct !== i && state.selected !== i : state.selected !== null && state.selected !== i) ? "opacity-40" : ""}`}>
                {o}{state.selected === i && " (your answer)"}{q.reveal?.correct === i && " ✓ Correct"}
              </button>
            ))}
          </div>
          {!q.reveal && state.selected !== null && <p role="status">Answer received.</p>}
          {q.reveal && (
            <div role="status" className={`notice ${state.selected === q.reveal.correct ? "bg-leaf" : "bg-coral"}`}>
              <p className="font-semibold">
                {state.selected === q.reveal.correct ? `Correct: +${state.gained}` : state.selected === null ? "No answer: +0" : "Not this time: +0"}
              </p>
              {q.reveal.explanation && <p>{q.reveal.explanation}</p>}
              {state.rank && <p>You are in position {state.rank}.</p>}
            </div>
          )}
        </>
      )}
    </div>
  );
}
