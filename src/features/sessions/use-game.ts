"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import type { Reply } from "./types";

export const realtimeUrl = () => process.env.NEXT_PUBLIC_REALTIME_URL ?? `${location.protocol}//${location.hostname}:3001`;

// Connects, identifies itself again after every reconnect, and tracks the latest state.
export function useGame<S>(event: string, payload: () => object | null) {
  const socket = useRef<Socket>(null);
  const identify = useRef(payload);
  const [state, setState] = useState<S | null>(null);
  const [online, setOnline] = useState(false);
  const [error, setError] = useState("");
  const [removed, setRemoved] = useState(false);
  const [lastReaction, setLastReaction] = useState<{ participantId: string; nickname: string; avatar: string; reaction: string; at: number } | null>(null);

  useEffect(() => {
    const s = io(realtimeUrl());
    socket.current = s;
    s.on("connect", () => {
      setOnline(true);
      const data = identify.current();
      if (!data) return setError("Join the game with its PIN first.");
      s.emit(event, data, (r: Reply) => setError(r.ok ? "" : r.error));
    });
    s.on("disconnect", () => setOnline(false));
    s.on("session:state", setState);
    s.on("session:reaction", setLastReaction);
    s.on("removed", () => setRemoved(true));
    return () => { s.disconnect(); };
  }, [event]);

  const send = useCallback((name: string, data: object = {}) => {
    socket.current?.emit(name, data, (r: Reply) => setError(r.ok ? "" : r.error));
  }, []);
  return { state, online, error, removed, send, lastReaction };
}

export function useSecondsLeft(remainingMs: number | undefined, state: unknown) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const end = Date.now() + (remainingMs ?? 0);
    const tick = () => setSeconds(Math.max(0, Math.ceil((end - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [remainingMs, state]);
  return seconds;
}
