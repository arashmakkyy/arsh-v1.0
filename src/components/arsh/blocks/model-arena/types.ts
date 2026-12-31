import type { ComponentType } from "react";

export interface ArenaModel {
  id: string;
  name: string;
  shortName?: string;
  provider: string;
  mark?: ComponentType<{ size?: number; className?: string }>;
  markColor?: string;
  price: { input: number; output: number };
  color?: string;
}

export interface ArenaPrompt {
  id: string;
  label: string;
  text: string;
}

export type ArenaChoice = "a" | "b" | "tie" | "bad";

export interface ArenaMetrics {
  ttftMs: number;
  tokensPerSecond: number;
  totalMs: number;
  outputTokens: number;
  costUsd: number;
}

export interface ArenaVote {
  round: number;
  prompt: string;
  models: [ArenaModel, ArenaModel];
  choice: ArenaChoice;
  winner: ArenaModel | null;
  metrics: [ArenaMetrics, ArenaMetrics];
}

export type ArenaStreamEvent =
  | string
  | { text?: string; inputTokens?: number; outputTokens?: number };

export class ArenaRunError extends Error {
  retryable: boolean;
  constructor(message: string, options?: { retryable?: boolean }) {
    super(message);
    this.name = "ArenaRunError";
    this.retryable = options?.retryable ?? true;
  }
}

export interface ModelArenaProps {
  contestants?: ArenaModel[];
  prompts?: ArenaPrompt[];
  run?: (
    model: ArenaModel,
    prompt: string,
    signal: AbortSignal,
  ) => AsyncIterable<ArenaStreamEvent>;
  onVote?: (vote: ArenaVote) => void;
  defaultBlind?: boolean;
  autoStart?: boolean;
  initialStandings?: Record<string, { wins: number; ties: number; losses: number }>;
  className?: string;
}
