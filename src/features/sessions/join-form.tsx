"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { io } from "socket.io-client";
import type { Reply } from "./types";
import { realtimeUrl } from "./use-game";

export function JoinForm({ name, ticket }: { name: string; ticket?: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const avatars = ["🦊","🐼","🐸","🦁","🐵","🐱","🐯","🐨","🐧","🦄","🐙","🐻"] as const;
  const [avatar, setAvatar] = useState<string>("🦊");

  function join(form: FormData) {
    setPending(true);
    setError("");
    const socket = io(realtimeUrl(), { reconnection: false });
    const finish = (message: string) => { setError(message); setPending(false); socket.disconnect(); };
    socket.on("connect_error", () => finish("Cannot reach the game server. Check your connection and try again."));
    socket.emit("participant:join", { pin: String(form.get("pin")).trim(), nickname: String(form.get("nickname")).trim(), avatar, ticket },
      (r: Reply<{ token: string; participantId: string }>) => {
        if (!r.ok) return finish(r.error);
        localStorage.setItem("caboot:" + r.participantId, r.token);
        socket.disconnect();
        router.push("/play/" + r.participantId);
      });
  }

  return (
    <form action={join} className="stack">
      <div className="rounded-2xl bg-grape/5 p-4"><p className="text-sm font-bold text-ink">Enter the six-digit PIN from your host.</p><p className="mt-1 text-xs leading-5 text-muted">Check the screen at the front of your classroom or ask your teacher.</p></div>
      <label className="field"><span>Game PIN</span>
        <input name="pin" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} minLength={6} required autoComplete="off" placeholder="000 000" aria-describedby="pin-help" className="!h-16 !text-center !font-display !text-3xl !font-extrabold !tracking-[.3em]" />
        <small id="pin-help">Numbers only · 6 digits</small>
      </label>
      <label className="field"><span>Your nickname</span>
        <input name="nickname" defaultValue={name} minLength={2} maxLength={20} required autoComplete="nickname" placeholder="What should we call you?" />
        <small>Choose a name your teacher will recognise.</small>
      </label>
      <fieldset className="stack gap-2"><legend className="text-sm font-bold">Choose your game avatar</legend><div className="grid grid-cols-6 gap-2 sm:grid-cols-8">{avatars.map((item) => <button key={item} type="button" aria-label={"Choose avatar " + item} aria-pressed={avatar===item} onClick={()=>setAvatar(item)} className={"grid aspect-square place-items-center rounded-2xl border text-2xl transition hover:-translate-y-1 " + (avatar===item?"border-grape bg-grape/10 ring-2 ring-grape/30":"border-[var(--caboot-border)] bg-paper")}>{item}</button>)}</div><p className="text-xs text-muted">Your avatar appears in the live game and leaderboard.</p></fieldset>
      {error && <p role="alert" className="notice notice-error">{error}</p>}
      <button className="btn min-h-13 w-full" disabled={pending}>{pending ? "Connecting to your game…" : "Join the game →"}</button>
      <p className="text-center text-xs leading-5 text-muted">Having trouble? Check the PIN and your internet connection.</p>
    </form>
  );
}
