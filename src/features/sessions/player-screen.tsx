"use client";
import { Leaderboard } from "./leaderboard";
import { Podium } from "./podium";
import { GameSound } from "./game-sound";
import type { PlayerState } from "./types";
import { useGame, useSecondsLeft } from "./use-game";

const PADS = [
  { bg: "bg-[#e21b3c]", shape: "▲", name: "Red triangle" },
  { bg: "bg-[#1368ce]", shape: "◆", name: "Blue diamond" },
  { bg: "bg-[#d89e00]", shape: "●", name: "Yellow circle" },
  { bg: "bg-[#26890c]", shape: "■", name: "Green square" },
  { bg: "bg-[#864cbf]", shape: "★", name: "Purple star" },
  { bg: "bg-[#df6b18]", shape: "⬟", name: "Orange hexagon" },
];

export function PlayerScreen({ participantId }: { participantId: string }) {
  const { state, online, error, removed, send } = useGame<PlayerState>("participant:reconnect", () => {
    const token = localStorage.getItem("caboot:" + participantId);
    return token ? { token } : null;
  });
  const seconds = useSecondsLeft(state?.question?.remainingMs, state);
  if (removed) return <main className="grid min-h-screen place-items-center bg-[#211044] px-5 text-center text-white"><div><span className="text-6xl">👋</span><h1 className="mt-5 text-3xl font-black">You left the game</h1><p className="mt-3 text-white/65">The host removed you from this session.</p></div></main>;
  if (!state) return <main className="grid min-h-screen place-items-center bg-[#211044] px-5 text-center text-white"><div><span className="text-5xl">✦</span><p role="status" className="mt-4 font-bold">{error || "Connecting to your game…"}</p><p className="mt-2 text-sm text-white/60">Keep this page open while we reconnect.</p></div></main>;
  const q = state.question;
  const complete = state.status === "COMPLETED";
  const revealed = !!q?.reveal;
  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_top,#7136a8_0%,#39165f_52%,#190d32_100%)] px-3 pb-6 pt-3 text-white sm:px-5">
      <div className="mx-auto max-w-3xl">
        <header className="mb-4 flex items-center justify-between gap-2"><span className="font-display text-xl font-black">CABOOT<span className="text-[#ffcf33]">!</span></span><div className="flex items-center gap-2"><GameSound questionId={q?.id} seconds={seconds} selected={state.selected} correct={q?.reveal?.correct} complete={complete}/><span className={"rounded-full px-3 py-2 text-[10px] font-black "+(online?"bg-emerald-400/15 text-emerald-200":"bg-amber-300/15 text-amber-200")}>{online?"● CONNECTED":"● RECONNECTING"}</span></div></header>
        {error&&<p role="alert" className="mb-3 rounded-xl bg-red-500/20 px-4 py-2 text-sm">{error}</p>}
        {state.status==="LOBBY"&&<section className="flex min-h-[75vh] flex-col items-center justify-center rounded-[2rem] border border-white/10 bg-[#172e55]/80 px-5 py-10 text-center shadow-2xl"><div className="avatar-bounce grid size-40 place-items-center rounded-[2rem] bg-[#4b168a] text-8xl shadow-xl">{state.avatar}</div><h1 className="mt-7 text-3xl font-black sm:text-5xl">{state.nickname}</h1><p className="mt-3 text-lg font-bold text-white/80">You're in!</p><p className="mt-2 max-w-sm text-sm leading-6 text-white/60">Look at the host screen. Your question will appear there. Get ready to tap the matching answer on your device.</p><div className="mt-8 flex items-center gap-2 rounded-full bg-white/10 px-5 py-3 text-sm font-bold"><span className="size-2 animate-pulse rounded-full bg-emerald-300"/>Waiting for the host to start</div></section>}
        {q&&!complete&&<section className="flex min-h-[76vh] flex-col">
          <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#160d29]/60 px-4 py-3"><div className="flex items-center gap-3"><span key={revealed ? (state.selected===q.reveal?.correct?"correct":"incorrect") : (q.open&&seconds<=5?"countdown":"normal")} className={"caboot-reaction text-3xl "+(revealed?(state.selected===q.reveal?.correct?"caboot-reaction-correct":"caboot-reaction-try"):q.open&&seconds<=5?"caboot-reaction-countdown":"")}>{revealed?(state.selected===q.reveal?.correct?"🎉":"💪"):q.open&&seconds<=5?"😮":state.avatar}</span><div><p className="text-sm font-black">{state.nickname}</p><p className="text-[10px] font-bold uppercase tracking-widest text-white/50">Question {q.number} of {state.total}</p></div></div><div className={"min-w-20 rounded-xl px-3 py-2 text-center "+(q.open&&seconds<=5?"bg-red-500 text-white":"bg-white text-[#211044]")}><span className="block text-[9px] font-black uppercase tracking-widest">Time</span><strong className="font-display text-2xl font-black tabular-nums">{state.status==="PAUSED"?"Ⅱ":q.open?seconds+"s":"—"}</strong></div></div>
          {state.status==="PAUSED"&&!revealed?<div className="flex flex-1 flex-col items-center justify-center rounded-3xl bg-white px-5 py-12 text-center text-[#211044]"><span className="text-6xl">⏸️</span><h2 className="mt-5 text-3xl font-black">Game paused</h2><p className="mt-2 text-sm text-slate-500">Take a breath. The host will resume shortly.</p></div>:q.open?<><div className="mb-4 rounded-2xl bg-white px-4 py-4 text-center text-[#211044]"><h1 className="text-xl font-black sm:text-2xl">Choose your answer!</h1><p className="mt-1 text-xs font-medium text-slate-500">Select the matching shape from the host's screen.</p></div><div className="grid flex-1 grid-cols-2 gap-3 sm:gap-4">{Array.from({length:q.optionCount},(_,i)=>({pad:PADS[i%PADS.length],index:i})).map(({pad,index})=><button key={index} type="button" aria-label={"Answer "+(index+1)+": "+pad.name} aria-pressed={state.selected===index} disabled={!online||state.selected!==null||!q.open} onClick={()=>send("answer:submit",{questionId:q.id,selected:index})} className={"relative flex min-h-32 flex-col items-center justify-center gap-2 rounded-2xl px-2 py-4 text-white shadow-xl transition hover:-translate-y-1 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-44 "+pad.bg+(state.selected===index?" ring-4 ring-white ring-offset-4 ring-offset-[#39165f]":"")}><span className="text-5xl leading-none sm:text-6xl">{pad.shape}</span><span className="text-xs font-black uppercase tracking-widest">Answer {index+1}</span>{state.selected===index&&<span className="absolute right-3 top-3 rounded-full bg-white px-2 py-1 text-xs font-black text-[#211044]">✓</span>}</button>)}</div>{state.selected!==null&&<div className="mt-4 rounded-2xl bg-emerald-400 px-4 py-3 text-center font-black text-[#103b2d]">Answer locked in! ✓</div>}</>:<div className="flex flex-1 flex-col items-center justify-center rounded-3xl bg-white px-5 py-10 text-center text-[#211044]"><span className="text-6xl">{state.selected===q.reveal?.correct?"🎉":"💪"}</span><p className="mt-5 text-xs font-black uppercase tracking-[.2em] text-slate-500">Answer revealed</p><h2 className={"mt-2 text-3xl font-black "+(state.selected===q.reveal?.correct?"text-emerald-600":"text-rose-600")}>{state.selected===q.reveal?.correct?"That's correct!":"Good try!"}</h2><p className="mt-4 font-display text-5xl font-black text-[#6334a0]">+{state.gained??0}</p><p className="text-xs font-bold uppercase tracking-widest text-slate-500">points earned</p>{q.reveal?.explanation&&<p className="mt-5 max-w-md text-sm text-slate-600">{q.reveal.explanation}</p>}</div>}
          {revealed&&state.top.length>0&&<div className="mt-4 rounded-2xl bg-white p-4 text-[#211044]"><Leaderboard rows={state.top} title="Live leaderboard"/></div>}
        </section>}
        {complete&&<section className="rounded-[2rem] bg-white px-5 py-10 text-center text-[#211044] shadow-2xl sm:px-9"><div className="avatar-bounce mx-auto grid size-28 place-items-center rounded-3xl bg-[#4b168a] text-6xl text-white">{state.avatar}</div><p className="mt-6 text-xs font-black uppercase tracking-[.2em] text-slate-500">Game complete</p><h1 className="mt-2 text-3xl font-black">Well played, {state.nickname}!</h1><p className="mt-3 text-sm text-slate-500">You finished in position <strong className="text-[#6334a0]">#{state.rank??"—"}</strong>.</p><p className="mt-5 font-display text-5xl font-black text-[#6334a0]">{state.score.toLocaleString()}</p><p className="text-xs font-bold uppercase tracking-widest text-slate-500">Final points</p><div className="mt-8 text-left"><Podium rows={state.top} title="Top three players"/><div className="mt-7"><Leaderboard rows={state.top} title="Final leaderboard"/></div></div></section>}
        {state.status==="CANCELLED"&&<section className="rounded-3xl bg-white p-8 text-center text-[#211044]"><h1 className="text-3xl font-black">This game has ended</h1><p className="mt-2 text-sm text-slate-500">Your host cancelled this session. Thanks for playing.</p></section>}
        <p className="mt-4 text-center text-xs text-white/45">Playing CABOOT! · {state.title}</p>
      </div>
    </main>
  );
}
