"use client";
import { Leaderboard } from "./leaderboard";
import type { PlayerState } from "./types";
import { useGame, useSecondsLeft } from "./use-game";

const ANSWER_STYLES = [
  "border-grape/20 bg-grape text-white hover:bg-[#5544d7]",
  "border-[#f1bf47] bg-sun text-ink hover:bg-[#ffda83]",
  "border-[#21b88f] bg-leaf text-ink hover:bg-[#47d1aa]",
  "border-[#ff7185] bg-coral text-ink hover:bg-[#ff91a1]",
  "border-[#dce1ec] bg-white text-ink hover:border-grape/40 hover:bg-grape/5",
  "border-ink bg-ink text-white hover:bg-[#273252]",
];

export function PlayerScreen({ participantId }: { participantId: string }) {
  const { state, online, error, removed, send } = useGame<PlayerState>("participant:reconnect", () => {
    const token = localStorage.getItem("caboot:" + participantId);
    return token ? { token } : null;
  });
  const seconds = useSecondsLeft(state?.question?.remainingMs, state);
  if (removed) return <div className="mx-auto max-w-xl px-4 py-16 text-center"><span className="mx-auto grid size-16 place-items-center rounded-2xl bg-coral/10 text-3xl text-coral">!</span><h1 className="mt-5 text-3xl">You left the game</h1><p className="mt-3 text-sm text-muted">The host removed you from this session.</p></div>;
  if (!state) return <div className="mx-auto max-w-md px-4 py-20 text-center"><span className="mx-auto grid size-12 animate-pulse place-items-center rounded-2xl bg-grape/10 text-xl text-grape">✦</span><p role="status" className="mt-4 font-semibold">{error || "Connecting to your game…"}</p><p className="mt-2 text-sm text-muted">Keep this page open while we reconnect.</p></div>;
  const q = state.question;
  const complete = state.status === "COMPLETED";
  return (
    <main className="page-shell max-w-3xl">
      <div className="mb-6 flex items-center justify-between gap-3"><span className="flex items-center gap-2 font-display text-lg font-extrabold">CABOOT<span className="text-grape">!</span></span><span className={"pill " + (online ? "pill-green" : "pill-yellow")}>{online ? "Connected" : "Reconnecting…"}</span></div>
      {error && <p role="alert" className="notice notice-error mb-4">{error}</p>}
      <div className="surface overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--caboot-border)] px-5 py-4 sm:px-7"><div><p className="eyebrow">Playing as</p><p className="mt-1 font-bold">{state.nickname}</p></div><div className="text-right"><p className="text-xs text-muted">Your score</p><p className="font-display text-2xl font-extrabold text-grape">{state.score.toLocaleString()} <span className="text-xs font-semibold text-muted">pts</span></p></div></div>
        {state.status === "LOBBY" && <div className="px-6 py-14 text-center sm:px-10"><span className="mx-auto grid size-16 place-items-center rounded-3xl bg-grape/10 text-3xl text-grape">✦</span><p className="eyebrow mt-6">You're in!</p><h1 className="mt-2 text-3xl sm:text-4xl">Get ready to play.</h1><p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-muted">You're in the game. Keep your screen open and wait for your host to start the first question.</p><div className="mx-auto mt-8 max-w-xs rounded-2xl bg-paper p-4 text-sm text-muted">Your answers are submitted as soon as you tap an option. Stay sharp!</div></div>}
        {complete && <div className="px-6 py-10 text-center sm:px-10"><span className="mx-auto grid size-16 place-items-center rounded-3xl bg-sun/25 text-3xl">🏆</span><p className="eyebrow mt-5">Game complete</p><h1 className="mt-2 text-3xl sm:text-4xl">Well played, {state.nickname}!</h1><p className="mt-3 text-muted">You finished <strong className="text-ink">{state.title}</strong> in position <strong className="text-grape">#{state.rank ?? "—"}</strong>.</p><p className="mt-5 font-display text-4xl font-extrabold text-grape">{state.score.toLocaleString()} <span className="text-base text-muted">points</span></p><div className="mt-8 text-left"><Leaderboard rows={state.top} title="Top players" /></div></div>}
        {state.status === "CANCELLED" && <div className="px-6 py-14 text-center"><span className="text-4xl">⏹</span><h1 className="mt-4 text-3xl">This game has ended</h1><p className="mt-2 text-sm text-muted">Your host cancelled this session. Thanks for playing.</p></div>}
        {q && <div className="p-5 sm:p-8">
          <div className="flex items-center justify-between gap-3 text-xs font-bold text-muted"><span>QUESTION {q.number} OF {state.total}</span><span>{state.status === "PAUSED" ? "PAUSED" : q.open ? "LIVE QUESTION" : "QUESTION CLOSED"}</span></div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-paper"><div className="h-full rounded-full bg-grape transition-all" style={{ width: ((q.number / Math.max(state.total, 1)) * 100) + "%" }} /></div>
          <div className="mt-7 flex flex-wrap items-end justify-between gap-3"><h1 className="max-w-2xl text-2xl leading-tight sm:text-4xl">{q.prompt}</h1><div className={"rounded-2xl px-4 py-2 text-center " + (seconds <= 5 && q.open ? "bg-coral/15 text-[#ad3048]" : "bg-grape/8 text-grape")}><p className="text-[10px] font-bold uppercase tracking-wider">Time left</p><p className="font-display text-2xl font-extrabold tabular-nums">{state.status === "PAUSED" ? "Ⅱ" : q.open ? seconds + "s" : "—"}</p></div></div>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            {q.options.map((o, i) => <button key={i} aria-pressed={state.selected === i} disabled={!q.open || !online || state.selected !== null} onClick={() => send("answer:submit", { questionId: q.id, selected: i })} className={"flex min-h-20 items-center gap-4 rounded-2xl border p-4 text-left text-base font-bold shadow-sm transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-24 sm:p-5 " + ANSWER_STYLES[i % ANSWER_STYLES.length] + (q.reveal && q.reveal.correct !== i && state.selected !== i ? " opacity-35" : "")}>
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/20 text-sm">{String.fromCharCode(65 + i)}</span><span className="flex-1">{o}</span>{state.selected === i && <span aria-hidden="true">✓</span>}
            </button>)}
          </div>
          {!q.reveal && state.selected !== null && <p role="status" className="notice notice-info mt-5">Answer received. Sit tight while everyone finishes.</p>}
          {q.reveal && <div role="status" className={"notice mt-5 " + (state.selected === q.reveal.correct ? "notice-success" : "notice-error")}><p className="font-bold">{state.selected === q.reveal.correct ? "Correct answer! +" + state.gained + " points" : state.selected === null ? "Time's up — no answer submitted." : "Not quite. Keep going!"}</p>{q.reveal.explanation && <p className="mt-1">{q.reveal.explanation}</p>}{state.rank && <p className="mt-1 font-semibold">You're currently in position #{state.rank}.</p>}</div>}
          {!q.open && !q.reveal && <p className="notice notice-info mt-5">The host is moving the game forward.</p>}
        </div>}
      </div>
      <p className="mt-5 text-center text-xs text-muted">Stay on this page to keep receiving live questions.</p>
    </main>
  );
}
