"use client";
import Link from "next/link";
import { useRef } from "react";
import { Leaderboard } from "./leaderboard";
import { Podium } from "./podium";
import { GameSound } from "./game-sound";
import type { HostState } from "./types";
import { useGame, useSecondsLeft } from "./use-game";

const PADS = [
  { bg: "bg-[#e21b3c]", shape: "▲" },
  { bg: "bg-[#1368ce]", shape: "◆" },
  { bg: "bg-[#d89e00]", shape: "●" },
  { bg: "bg-[#26890c]", shape: "■" },
  { bg: "bg-[#18a999]", shape: "★" },
  { bg: "bg-[#d9b56d] text-[#101827]", shape: "⬟" },
];

export function HostScreen({ sessionId, ticket }: { sessionId: string; ticket: string }) {
  const { state, online, error, send, lastReaction } = useGame<HostState>("host:join", () => ({ sessionId, ticket }));
  const seconds = useSecondsLeft(state?.question?.remainingMs, state);
  const stage = useRef<HTMLElement>(null);
  async function fullscreen() {
    if (!stage.current) return;
    if (document.fullscreenElement) await document.exitFullscreen();
    else await stage.current.requestFullscreen();
  }
  if (!state) return <div className="min-h-screen bg-[#101827] px-4 py-24 text-center text-white"><p className="text-xl font-bold">{error || "Connecting to the live game…"}</p><p className="mt-2 text-sm text-white/60">Preparing your game stage.</p></div>;
  const q = state.question;
  const over = state.status === "COMPLETED" || state.status === "CANCELLED";
  return (
    <main ref={stage} className="min-h-screen overflow-hidden bg-[radial-gradient(ellipse_at_top,#2563eb_0%,#172b4d_52%,#101827_100%)] text-white">
      <header className="flex min-h-16 items-center justify-between gap-3 border-b border-white/10 bg-[#101827]/70 px-4 sm:px-7">
        <Link href="/dashboard/quizzes" className="font-display text-xl font-extrabold tracking-tight text-white">CABEX<span className="text-[#d9b56d]">!</span></Link>
        <div className="flex items-center gap-2 text-xs font-bold sm:gap-4"><span className={online?"text-emerald-300":"text-amber-300"}>{online?"● LIVE":"● RECONNECTING"}</span><span className="rounded-full bg-white/10 px-3 py-2">♟ {state.players.length}</span><GameSound questionId={q?.id} seconds={seconds} selected={null} correct={q?.reveal?.correct} complete={over}/><button onClick={fullscreen} className="rounded-xl bg-white/10 px-3 py-2 hover:bg-white/20" aria-label="Toggle full screen">⛶</button></div>
      </header>
      {error && <p role="alert" className="mx-auto mt-3 max-w-5xl rounded-xl bg-red-500/20 px-4 py-2 text-sm">{error}</p>}
      {lastReaction && <div key={lastReaction.at} className="caboot-live-reaction fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl border border-white/20 bg-[#101827]/95 px-5 py-4 text-white shadow-2xl"><span className="text-4xl">{lastReaction.avatar}</span><span className="font-black">{lastReaction.nickname}</span><span className="text-4xl">{lastReaction.reaction}</span></div>}
      {over ? <div className="mx-auto max-w-5xl px-4 py-12"><div className="text-center"><p className="text-sm font-bold uppercase tracking-[.2em] text-white/60">Game complete</p><h1 className="mt-3 text-4xl font-black sm:text-6xl">That's a wrap!</h1></div><div className="mt-10 rounded-3xl bg-white p-6 text-[#101827] sm:p-10"><Podium rows={state.leaderboard} title="CABEX champions"/><div className="mt-10"><Leaderboard rows={state.leaderboard} title="Final rankings"/></div><Link href="/dashboard/reports" className="btn mt-8">View game report</Link></div></div> : <>
        <section className="mx-auto max-w-7xl px-4 pb-6 pt-5 sm:px-7">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-0 overflow-hidden rounded-2xl bg-white text-[#101827] shadow-2xl sm:flex-nowrap">
            <div className="px-5 py-3 text-center text-sm sm:text-left"><span className="font-bold">Join at CABEX Quiz</span><span className="block text-xs text-slate-500">Open the Join page</span></div>
            <div className="border-l border-slate-200 px-6 py-2 text-center"><span className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-500">Game PIN</span><strong className="font-display text-4xl font-black tracking-wider sm:text-5xl">{state.pin.replace(/(\d{3})(\d{3})/,"$1 $2")}</strong></div>
            <div className="px-5 py-3 text-center"><span className="block text-xs font-bold">{state.players.length} players joined</span><span className="text-[11px] text-slate-500">Share the PIN to join</span></div>
          </div>
        </section>
        <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-7">
          <section className="mb-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-[#17243a]/65 p-4"><p className="text-xs font-bold uppercase tracking-wider text-white/55">Participation</p><p className="mt-1 text-3xl font-black">{state.players.length ? Math.round((state.answered / state.players.length) * 100) : 0}%</p><div className="mt-3 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-emerald-300 transition-all" style={{ width: (state.players.length ? Math.min(100, state.answered / state.players.length * 100) : 0) + "%" }}/></div><p className="mt-2 text-xs text-white/60">{state.answered} of {state.players.length} players answered</p></div>
            <div className="rounded-2xl border border-white/10 bg-[#17243a]/65 p-4"><p className="text-xs font-bold uppercase tracking-wider text-white/55">Connected players</p><p className="mt-1 text-3xl font-black">{state.players.filter(p=>p.connected).length}<span className="text-lg text-white/45"> / {state.players.length}</span></p><p className="mt-2 text-xs text-white/60">{state.players.filter(p=>!p.connected).length} currently offline</p></div>
            <div className="rounded-2xl border border-white/10 bg-[#17243a]/65 p-4"><p className="text-xs font-bold uppercase tracking-wider text-white/55">Question progress</p><p className="mt-1 text-3xl font-black">{q?.number ?? 0}<span className="text-lg text-white/45"> / {state.total}</span></p><p className="mt-2 text-xs text-white/60">{q ? (q.open ? "Question is live" : q.reveal ? "Answers revealed" : "Question closed") : "Waiting to begin"}</p></div>
          </section>
          <section className="mb-5 rounded-2xl border border-white/10 bg-[#17243a]/65 p-4">
            <div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-base font-black">Player activity</h2><span className="text-xs text-white/50">{state.players.length} players</span></div>
            {state.players.length ? <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{state.players.map(p=><div key={p.id} className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2"><span className="text-2xl">{p.avatar}</span><span className="min-w-0 flex-1 truncate text-sm font-bold">{p.nickname}</span><span className={"rounded-full px-2 py-1 text-[10px] font-black "+(p.connected?"bg-emerald-400/15 text-emerald-200":"bg-amber-300/15 text-amber-200")}>{p.connected?"CONNECTED":"OFFLINE"}</span></div>)}</div> : <p className="text-sm text-white/50">Players will appear here when they join.</p>}
          </section>
          {q?.reveal && <section className="mb-5 rounded-2xl border border-white/10 bg-[#17243a]/65 p-4"><h2 className="mb-3 text-base font-black">Answer distribution</h2><div className="grid gap-3 sm:grid-cols-2">{q.reveal.counts.map((count,i)=>{const total=q.reveal!.counts.reduce((a,b)=>a+b,0);const pct=total?Math.round(count/total*100):0;return <div key={i}><div className="mb-1 flex justify-between gap-2 text-xs font-bold"><span>Option {i+1} {q.reveal!.correct===i?"✓ Correct":""}</span><span>{count} ({pct}%)</span></div><div className="h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-[#d9b56d] transition-all" style={{width:pct+"%"}}/></div></div>})}</div></section>}
          {!q ? <section className="mx-auto max-w-5xl rounded-[2rem] border border-white/15 bg-[#172b4d] px-5 py-10 text-center shadow-2xl sm:px-10 sm:py-14"><p className="text-xs font-black uppercase tracking-[.25em] text-white/50">Waiting room</p><h1 className="mt-3 text-4xl font-black sm:text-6xl">Get ready to play!</h1><p className="mt-3 text-white/70">Players appear here as they join the game.</p><div className="mx-auto mt-9 flex max-w-4xl flex-wrap justify-center gap-3">{state.players.map(p=><div key={p.id} className="avatar-bounce flex items-center gap-3 rounded-2xl bg-[#2563eb] px-4 py-3 shadow-lg"><span className="text-4xl">{p.avatar}</span><span className="font-extrabold">{p.nickname}</span></div>)}</div>{state.players.length===0&&<div className="mt-8 text-6xl opacity-40">🎮</div>}<button className="mt-10 rounded-xl bg-white px-10 py-4 text-lg font-black text-[#101827] shadow-xl disabled:opacity-40" disabled={!state.players.length} onClick={()=>send("host:start")}>Start game ▶</button></section> : <section className="mx-auto max-w-6xl">
            <div className="mb-5 flex items-center justify-between gap-3"><span className="rounded-full bg-white/15 px-4 py-2 text-sm font-extrabold">QUESTION {q.number} / {state.total}</span><span className={"rounded-full px-5 py-2 font-black " +(q.open?"bg-emerald-400 text-[#103b2d]":"bg-white/20 text-white")}>{state.status==="PAUSED"?"PAUSED":q.open?seconds+"s":"ANSWERS CLOSED"}</span></div>
            <div className="rounded-2xl bg-white px-5 py-7 text-center text-[#24202c] shadow-2xl sm:px-10 sm:py-9"><h1 className="text-2xl font-black leading-tight sm:text-4xl">{q.prompt}</h1></div>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">{q.options.map((option,i)=><div key={i} className={"flex min-h-24 items-center gap-4 rounded-2xl px-5 py-4 text-white shadow-xl sm:min-h-32 sm:px-7 "+PADS[i%PADS.length].bg+(q.reveal?.correct===i?" ring-4 ring-white":"")}><span className="text-4xl sm:text-5xl">{PADS[i%PADS.length].shape}</span><span className="flex-1 text-lg font-extrabold sm:text-2xl">{option}</span>{q.reveal&&<span key={q.id+"-"+q.reveal.counts[i]} className="caboot-vote-count rounded-xl bg-black/20 px-3 py-2 text-sm font-black">{q.reveal.counts[i]} votes {q.reveal.correct===i?"✓":""}</span>}</div>)}</div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#17243a]/65 px-5 py-4"><p className="text-sm font-bold text-white/80">{state.answered} of {state.players.length} players answered</p><div className="flex flex-wrap gap-2">{q.open&&<button className="rounded-xl bg-white px-4 py-2 font-bold text-[#101827]" onClick={()=>send("host:close-question")}>End question</button>}{state.status==="RUNNING"&&!q.reveal&&<button className="rounded-xl bg-white/15 px-4 py-2 font-bold" onClick={()=>send("host:pause")}>Ⅱ Pause</button>}{state.status==="PAUSED"&&<button className="rounded-xl bg-white px-4 py-2 font-bold text-[#101827]" onClick={()=>send("host:resume")}>▶ Resume</button>}{q.reveal&&<button className="rounded-xl bg-[#d9b56d] px-5 py-2 font-black text-[#101827]" onClick={()=>send("host:next-question")}>{q.number===state.total?"Finish game":"Next question →"}</button>}</div></div>
            {q.reveal&&<div className="mt-6 rounded-3xl bg-white p-5 text-[#101827] sm:p-7"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-black">Answer summary</h2><span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-bold text-emerald-800">Correct: {q.options[q.reveal.correct]}</span></div><div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">{q.reveal.counts.map((count,i)=><div key={i} className="rounded-xl bg-slate-100 p-3 text-center"><span className="text-2xl">{PADS[i%PADS.length].shape}</span><strong className="mt-1 block text-2xl">{count}</strong><span className="text-xs text-slate-500">answers</span></div>)}</div>{q.reveal.explanation&&<p className="mt-4 text-sm text-slate-600">{q.reveal.explanation}</p>}{state.showLeaderboard&&<div className="mt-7"><Leaderboard rows={state.leaderboard} title="Live leaderboard"/></div>}</div>}
          </section>}
          <section className="mt-6 flex flex-wrap items-center justify-center gap-2">{state.status==="LOBBY"&&<button className="rounded-xl bg-[#d9b56d] px-5 py-3 font-black text-[#101827]" onClick={()=>send("host:start")} disabled={!state.players.length}>▶ Start game</button>}<button className="rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-bold" onClick={()=>send("host:settings",{showLeaderboard:!state.showLeaderboard})}>{state.showLeaderboard?"Hide":"Show"} leaderboard</button><button className="rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-bold" onClick={()=>send("host:late-join",{allow:!state.allowLateJoin})}>{state.allowLateJoin?"Disable":"Allow"} late join</button><button className="rounded-xl border border-red-300/30 bg-red-500/15 px-4 py-3 text-sm font-bold text-red-100" onClick={()=>send("host:end")}>End game</button></section>
        </div>
      </>}
    </main>
  );
}
