"use client";
import { useEffect, useRef, useState } from "react";

type Props = { questionId?: string; seconds: number; selected: number | null; correct?: number; complete: boolean };

export function GameSound({ questionId, seconds, selected, correct, complete }: Props) {
  const [enabled, setEnabled] = useState(false);
  const previous = useRef({ questionId: "", seconds: 0, selected: null as number | null, revealed: false, complete: false });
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
  return <button type="button" onClick={() => setEnabled((value) => !value)} aria-pressed={enabled} className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-ink">{enabled ? "🔊 Sound on" : "🔇 Sound off"}</button>;
}
