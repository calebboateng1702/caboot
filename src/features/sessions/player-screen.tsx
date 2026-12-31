"use client";
import { Leaderboard } from "./leaderboard";
import { Podium } from "./podium";
import { GameSound } from "./game-sound";
import type { PlayerState } from "./types";
import { useGame, useSecondsLeft } from "./use-game";

const ANSWERS = [
  { colour: "bg-[#e84b5b] hover:bg-[#d83d4d]", shape: "▲", label: "Red triangle" },
  { colour: "bg-[#2878df] hover:bg-[#1767cd]", shape: "◆", label: "Blue diamond" },
  { colour: "bg-[#e9a928] hover:bg-[#d79718]", shape: "●", label: "Yellow circle" },
  { colour: "bg-[#229d69] hover:bg-[#18895a]", shape: "■", label: "Green square" },
  { colour: "bg-[#8b5bd6] hover:bg-[#7848c5]", shape: "★", label: "Purple star" },
  { colour: "bg-[#e87932] hover:bg-[#d56824]", shape: "⬟", label: "Orange hexagon" },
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
  const answerCount = q?.optionCount ?? 0;
  return (
    <main className="min-h-screen bg-[#f4f5fa] px-3 pb-8 pt-4 sm:px-5">
      <div className="mx-auto max-w-2xl">
        <header className="mb-4 flex items-center justify-between gap-3"><span className="font-display text-xl font-extrabold">CABOOT<span className="text-grape">!</span></span><div className="flex items-center gap-2"><GameSound questionId={q?.id} seconds={seconds} selected={state.selected} correct={q?.reveal?.correct} complete={complete} /><span className={"pill " + (online ? "pill-green" : "pill-yellow")}>{online ? "Connected" : "Reconnecting…"}</span><span className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-ink">{state.score.toLocaleString()} pts</span></div></header>
        {error && <p role="alert" className="notice notice-error mb-4">{error}</p>}
        {state.status === "LOBBY" && <section className="surface px-6 py-14 text-center sm:px-10"><span className="mx-auto grid size-16 place-items-center rounded-3xl bg-grape/10 text-3xl text-grape">✦</span><p className="eyebrow mt-6">You're in the game</p><h1 className="mt-2 text-3xl sm:text-4xl">Eyes on the big screen!</h1><p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-muted">The question and answer choices will appear on your host's screen. Use the matching colour and shape below when the question begins.</p><div className="mx-auto mt-8 grid max-w-sm grid-cols-2 gap-2">{ANSWERS.slice(0,4).map((a)=><div key={a.label} className={"rounded-xl p-3 text-center text-white " + a.colour}><span className="text-2xl">{a.shape}</span><span className="ml-2 text-xs font-bold">{a.label}</span></div>)}</div></section>}
        {q && !complete && <section className="surface overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--caboot-border)] px-4 py-4 sm:px-6"><div><p className="eyebrow">Question {q.number} of {state.total}</p><p className="mt-1 flex items-center gap-2 text-sm font-bold"><span className="avatar-bounce text-2xl" aria-hidden="true">{state.avatar}</span>{state.nickname}</p></div><div className={"min-w-16 rounded-xl px-3 py-2 text-center " + (seconds <= 5 && q.open ? "bg-coral/15 text-[#ad3048]" : "bg-grape/10 text-grape")}><p className="text-[10px] font-bold uppercase">Time</p><p className="font-display text-2xl font-extrabold tabular-nums">{state.status === "PAUSED" ? "Ⅱ" : q.open ? seconds + "s" : "—"}</p></div></div>
          {q.open ? <div className="p-4 sm:p-6"><div className="mb-5 rounded-2xl bg-ink px-4 py-5 text-center text-white"><p className="text-xs font-bold uppercase tracking-wider text-white/60">Answer on your device</p><h1 className="mt-2 text-2xl text-white sm:text-3xl">Choose the matching shape</h1><p className="mt-2 text-xs text-white/65">Read the question on the shared screen, then tap your answer.</p></div><div className="grid grid-cols-2 gap-3">{Array.from({length:answerCount},(_,i)=>({choice:ANSWERS[i%ANSWERS.length],index:i})).map(({choice,index})=><button key={index} type="button" aria-label={"Answer " + (index+1) + ": " + choice.label} aria-pressed={state.selected===index} disabled={!online || state.selected!==null || !q.open} onClick={()=>send("answer:submit",{questionId:q.id,selected:index})} className={"flex min-h-32 flex-col items-center justify-center gap-2 rounded-2xl p-4 text-white shadow-md transition hover:-translate-y-0.5 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-55 " + choice.colour + (state.selected===index?" ring-4 ring-ink ring-offset-2":"")}><span className="text-5xl leading-none" aria-hidden="true">{choice.shape}</span><span className="text-xs font-extrabold uppercase tracking-wider">Answer {index+1}</span></button>)}</div>{state.selected!==null&&<p role="status" className="notice notice-info mt-4 text-center font-bold">Answer locked in! Keep watching the big screen.</p>}</div> : <div className="px-5 py-10 text-center"><p className="eyebrow">{q.reveal?"Answer revealed":"Question closed"}</p><h2 className={"mt-2 text-2xl " + (q.reveal ? state.selected === q.reveal.correct ? "text-[#14775d]" : "text-[#ad3048]" : "")}>{q.reveal?(state.selected===q.reveal.correct?"That's correct!":"Good try!"):"Waiting for the next question…"}</h2>{q.reveal&&<><p className="mt-3 font-display text-4xl font-extrabold text-grape">+{state.gained??0} <span className="text-base">points</span></p>{q.reveal.explanation&&<p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">{q.reveal.explanation}</p>}{state.top.length>0&&<div className="mx-auto mt-8 max-w-lg text-left"><Leaderboard rows={state.top} title="Live leaderboard" /></div>}</>}</div>}
        </section>}
        {complete&&<section className="surface px-6 py-10 text-center sm:px-10"><span className="mx-auto grid size-16 place-items-center rounded-3xl bg-sun/25 text-3xl">🏆</span><p className="eyebrow mt-5">Game complete</p><h1 className="mt-2 text-3xl">Well played, {state.nickname}!</h1><p className="mt-3 text-sm text-muted">You finished {state.title} in position <strong className="text-grape">#{state.rank??"—"}</strong>.</p><p className="mt-5 font-display text-5xl font-extrabold text-grape">{state.score.toLocaleString()}</p><p className="text-xs font-bold uppercase tracking-wider text-muted">Final points</p><div className="mt-8 text-left"><Podium rows={state.top} title="Top three" /><div className="mt-6"><Leaderboard rows={state.top} title="Top players" /></div></div></section>}
        {state.status==="CANCELLED"&&<section className="surface px-6 py-12 text-center"><h1 className="text-3xl">This game has ended</h1><p className="mt-2 text-sm text-muted">Your host cancelled this session. Thanks for playing.</p></section>}
        <p className="mt-5 text-center text-xs text-muted"><span className="avatar-bounce mr-1 inline-block text-lg">{state.avatar}</span>Playing as {state.nickname} · Keep this screen open during the game.</p>
      </div>
    </main>
  );
}
