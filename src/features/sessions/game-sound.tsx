"use client";
import { useEffect, useRef, useState } from "react";

type Props = { questionId?: string; seconds: number; selected: number | null; correct?: number; complete: boolean };
const MELODY = [523.25,659.25,783.99,659.25,587.33,698.46,880,698.46,523.25,659.25,783.99,1046.5,880,783.99,659.25,587.33];

export function GameSound({ questionId, seconds, selected, correct, complete }: Props) {
  const [enabled, setEnabled] = useState(false);
  const musicRef = useRef<AudioContext | null>(null);
  const musicTimer = useRef<number | null>(null);
  const noteRef = useRef(0);
  const previous = useRef({ questionId: "", seconds: 0, selected: null as number | null, revealed: false, complete: false });

  function stopMusic() {
    if (musicTimer.current !== null) window.clearInterval(musicTimer.current);
    musicTimer.current = null;
    if (musicRef.current) { void musicRef.current.close(); musicRef.current = null; }
  }
  function startMusic() {
    try {
      const Audio = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Audio) return;
      const context = new Audio();
      musicRef.current = context;
      void context.resume();
      const playNote = () => {
        if (context.state !== "running") return;
        const now = context.currentTime;
        const melody = context.createOscillator();
        const harmony = context.createOscillator();
        const gain = context.createGain();
        melody.type = "triangle"; harmony.type = "sine";
        melody.frequency.setValueAtTime(MELODY[noteRef.current % MELODY.length], now);
        harmony.frequency.setValueAtTime(MELODY[noteRef.current % MELODY.length] / 2, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.018, now + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.27);
        melody.connect(gain); harmony.connect(gain); gain.connect(context.destination);
        melody.start(now); harmony.start(now); melody.stop(now + 0.28); harmony.stop(now + 0.28);
        noteRef.current += 1;
      };
      playNote();
      musicTimer.current = window.setInterval(playNote, 300);
    } catch { /* Audio is an optional enhancement. */ }
  }
  function play(notes: number[], duration = 0.09, wave: OscillatorType = "sine") {
    if (!enabled || typeof window === "undefined") return;
    try {
      const Audio = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Audio) return;
      const context = new Audio();
      notes.forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const start = context.currentTime + index * duration;
        oscillator.type = wave;
        oscillator.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.065, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        oscillator.connect(gain); gain.connect(context.destination);
        oscillator.start(start); oscillator.stop(start + duration);
      });
      window.setTimeout(() => void context.close(), notes.length * duration * 1000 + 250);
    } catch { /* Audio is an optional enhancement. */ }
  }
  useEffect(() => {
    const p = previous.current;
    if (questionId && questionId !== p.questionId) play([660, 880], 0.12, "triangle");
    if (questionId && seconds > 0 && seconds <= 5 && seconds !== p.seconds) play([520], 0.045, "square");
    if (selected !== null && selected !== p.selected) play([740], 0.08);
    const revealed = correct !== undefined;
    if (revealed && !p.revealed) play(selected === correct ? [523, 659, 784] : [220, 165], 0.16, "triangle");
    if (complete && !p.complete) play([523, 659, 784, 1046], 0.2, "triangle");
    previous.current = { questionId: questionId ?? "", seconds, selected, revealed, complete };
  }, [questionId, seconds, selected, correct, complete, enabled]);

  useEffect(() => () => stopMusic(), []);
  function toggleSound() {
    if (enabled) stopMusic();
    else startMusic();
    setEnabled(value => !value);
  }
  return <button type="button" onClick={toggleSound} aria-pressed={enabled} className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-ink">{enabled ? "🔊 Music & sound on" : "🔇 Music & sound off"}</button>;
}
