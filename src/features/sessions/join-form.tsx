"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { io } from "socket.io-client";
import type { Reply } from "./types";
import { realtimeUrl } from "./use-game";

const AVATARS = [
  { emoji: "🦊", name: "Foxy", colour: "from-orange-400 to-rose-500" },
  { emoji: "🐼", name: "Panda", colour: "from-slate-500 to-slate-800" },
  { emoji: "🐸", name: "Froggy", colour: "from-lime-400 to-emerald-600" },
  { emoji: "🦁", name: "Leo", colour: "from-amber-400 to-orange-600" },
  { emoji: "🐵", name: "Momo", colour: "from-yellow-500 to-amber-700" },
  { emoji: "🐱", name: "Mittens", colour: "from-pink-400 to-purple-500" },
  { emoji: "🐯", name: "Tiger", colour: "from-orange-500 to-red-600" },
  { emoji: "🐨", name: "Koko", colour: "from-slate-400 to-blue-500" },
  { emoji: "🐧", name: "Pip", colour: "from-cyan-400 to-blue-700" },
  { emoji: "🦄", name: "Nova", colour: "from-fuchsia-400 to-violet-600" },
  { emoji: "🐙", name: "Octo", colour: "from-violet-400 to-indigo-600" },
  { emoji: "🐻", name: "Bobo", colour: "from-amber-600 to-stone-800" },
  { emoji: "🐺", name: "Wolfie", colour: "from-slate-500 to-indigo-700" },
  { emoji: "🦋", name: "Flutter", colour: "from-sky-400 to-violet-600" },
  { emoji: "🐲", name: "Draco", colour: "from-emerald-500 to-teal-800" },
  { emoji: "🦉", name: "Hoot", colour: "from-amber-500 to-stone-700" },
  { emoji: "🐬", name: "Splash", colour: "from-cyan-400 to-blue-700" },
  { emoji: "🦖", name: "Rex", colour: "from-green-500 to-lime-700" },
  { emoji: "🐝", name: "Buzz", colour: "from-yellow-400 to-amber-700" },
  { emoji: "🦓", name: "Ziggy", colour: "from-slate-400 to-slate-700" },
  { emoji: "🦒", name: "Gigi", colour: "from-yellow-500 to-orange-700" },
  { emoji: "🦈", name: "Chomp", colour: "from-blue-500 to-slate-800" },
  { emoji: "🐢", name: "Shelly", colour: "from-green-500 to-emerald-800" },
] as const;

export function JoinForm({ name, ticket }: { name: string; ticket?: string }) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [pin, setPin] = useState("");
  const [nickname, setNickname] = useState(name);
  const [avatar, setAvatar] = useState<string>("🦊");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  function join() {
    setPending(true); setError("");
    const socket = io(realtimeUrl(), { reconnection: false });
    const finish = (message: string) => { setError(message); setPending(false); socket.disconnect(); };
    socket.on("connect_error", () => finish("Cannot reach the game server. Check your connection and try again."));
    socket.emit("participant:join", { pin: pin.trim(), nickname: nickname.trim(), avatar, ticket },
      (r: Reply<{ token: string; participantId: string }>) => {
        if (!r.ok) return finish(r.error);
        localStorage.setItem("caboot:" + r.participantId, r.token);
        socket.disconnect();
        router.push("/play/" + r.participantId);
      });
  }

  return (
    <section className="mx-auto w-full max-w-md overflow-hidden rounded-[2rem] border border-white/15 bg-white p-5 text-[#211044] shadow-2xl sm:p-7">
      <div className="mb-6 flex items-center justify-between"><span className="font-display text-2xl font-black">CABOOT<span className="text-[#7142b5]">!</span></span><span className="rounded-full bg-[#7142b5]/10 px-3 py-1 text-xs font-black text-[#7142b5]">STEP {step} / 3</span></div>
      <div className="mb-7 flex gap-2">{[1,2,3].map(n=><span key={n} className={"h-1.5 flex-1 rounded-full "+(step>=n?"bg-[#7142b5]":"bg-slate-200")}/>)}</div>
      {step===1&&<div><p className="text-xs font-black uppercase tracking-[.2em] text-[#7142b5]">Let's play</p><h1 className="mt-2 text-3xl font-black">Enter game PIN</h1><p className="mt-2 text-sm text-slate-500">Ask your host for the six-digit code.</p><label className="mt-7 block"><span className="mb-2 block text-sm font-bold">Game PIN</span><input autoFocus value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,"").slice(0,6))} inputMode="numeric" autoComplete="off" placeholder="000 000" className="h-16 w-full rounded-2xl border-2 border-slate-200 bg-slate-50 text-center font-display text-3xl font-black tracking-[.25em] outline-none focus:border-[#7142b5]"/></label><button disabled={pin.length!==6} onClick={()=>{setError("");setStep(2)}} className="mt-5 min-h-14 w-full rounded-xl bg-[#211044] px-5 font-black text-white disabled:opacity-35">Continue →</button></div>}
      {step===2&&<div><p className="text-xs font-black uppercase tracking-[.2em] text-[#7142b5]">Who's playing?</p><h1 className="mt-2 text-3xl font-black">Choose a nickname</h1><p className="mt-2 text-sm text-slate-500">This is the name your host and classmates will see.</p><label className="mt-7 block"><span className="mb-2 block text-sm font-bold">Your nickname</span><input autoFocus value={nickname} onChange={e=>setNickname(e.target.value.slice(0,20))} minLength={2} maxLength={20} placeholder="Enter your nickname" className="h-14 w-full rounded-xl border-2 border-slate-200 px-4 text-lg font-bold outline-none focus:border-[#7142b5]"/></label><div className="mt-5 flex gap-2"><button onClick={()=>setStep(1)} className="min-h-12 flex-1 rounded-xl bg-slate-100 font-bold">← Back</button><button disabled={nickname.trim().length<2} onClick={()=>setStep(3)} className="min-h-12 flex-[2] rounded-xl bg-[#211044] font-black text-white disabled:opacity-35">Choose avatar →</button></div></div>}
      {step===3&&<div><p className="text-xs font-black uppercase tracking-[.2em] text-[#7142b5]">Make it yours</p><h1 className="mt-2 text-3xl font-black">Pick your character</h1><p className="mt-2 text-sm text-slate-500">Choose an avatar to represent you in the game.</p><div className="mt-5 grid grid-cols-4 gap-2">{AVATARS.map(a=><button key={a.emoji} type="button" aria-label={"Choose "+a.name} aria-pressed={avatar===a.emoji} onClick={()=>setAvatar(a.emoji)} className={"flex aspect-square flex-col items-center justify-center rounded-2xl bg-gradient-to-br text-white transition "+a.colour+(avatar===a.emoji?" scale-105 ring-4 ring-[#7142b5] ring-offset-2":" opacity-75 hover:opacity-100")}><span className="text-3xl sm:text-4xl">{a.emoji}</span><span className="mt-1 text-[10px] font-black">{a.name}</span></button>)}</div><div className="mt-5 rounded-xl bg-slate-100 px-4 py-3 text-center"><span className="text-3xl">{avatar}</span><p className="mt-1 text-sm font-black">{nickname}</p></div>{error&&<p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}<div className="mt-4 flex gap-2"><button disabled={pending} onClick={()=>setStep(2)} className="min-h-12 flex-1 rounded-xl bg-slate-100 font-bold">← Back</button><button disabled={pending} onClick={join} className="min-h-12 flex-[2] rounded-xl bg-[#7142b5] font-black text-white shadow-lg disabled:opacity-50">{pending?"Joining game…":"Let's go! 🚀"}</button></div></div>}
      <p className="mt-6 text-center text-[11px] text-slate-400">By joining, you agree to play fair and have fun.</p>
    </section>
  );
}
