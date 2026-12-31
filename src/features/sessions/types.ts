import type { Standing } from "./scoring";
export type Status = "LOBBY" | "RUNNING" | "PAUSED" | "COMPLETED" | "CANCELLED";
export type LiveQuestion = {
  id: string; number: number; prompt: string; options: string[];
  open: boolean; remainingMs: number;
  // Present only after the question is closed.
  reveal?: { correct: number; explanation: string | null; counts: number[] };
};
export type HostState = {
  title: string; pin: string; status: Status; allowLateJoin: boolean; total: number;
  question: LiveQuestion | null; answered: number; autoAdvance: boolean; showLeaderboard: boolean; leaderboard: Standing[];
  players: { id: string; nickname: string; avatar: string; connected: boolean }[];
};
export type PlayerQuestion = {
  id: string; number: number; optionCount: number; open: boolean; remainingMs: number;
  reveal?: { correct: number; explanation: string | null };
};
export type PlayerState = {
  title: string; nickname: string; avatar: string; status: Status; total: number;
  question: PlayerQuestion | null; selected: number | null;
  score: number; gained: number | null; rank: number | null; top: Standing[];
};
export type Reply<T = object> = ({ ok: true } & T) | { ok: false; error: string };
