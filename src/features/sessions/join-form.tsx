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

  function join(form: FormData) {
    setPending(true);
    setError("");
    const socket = io(realtimeUrl(), { reconnection: false });
    const finish = (message: string) => { setError(message); setPending(false); socket.disconnect(); };
    socket.on("connect_error", () => finish("Cannot reach the game server. Check your connection."));
    socket.emit("participant:join", { pin: String(form.get("pin")), nickname: String(form.get("nickname")), ticket },
      (r: Reply<{ token: string; participantId: string }>) => {
        if (!r.ok) return finish(r.error);
        localStorage.setItem(`caboot:${r.participantId}`, r.token);
        socket.disconnect();
        router.push(`/play/${r.participantId}`);
      });
  }

  return (
    <form action={join} className="stack">
      <label className="field"><span>Game PIN</span>
        <input name="pin" inputMode="numeric" pattern="\d{6}" maxLength={6} required autoComplete="off" />
      </label>
      <label className="field"><span>Nickname</span>
        <input name="nickname" defaultValue={name} minLength={2} maxLength={20} required />
      </label>
      {error && <p role="alert" className="notice bg-coral">{error}</p>}
      <button className="btn" disabled={pending}>{pending ? "Joining…" : "Join game"}</button>
    </form>
  );
}
