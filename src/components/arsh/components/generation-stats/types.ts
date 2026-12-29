import type { ReactNode } from "react";

export type GenerationProvider =
  | "anthropic" | "openai" | "google" | "xai"
  | "mistral" | "deepseek" | "meta" | "qwen";
export type GenerationStatus =
  | "idle" | "waiting" | "streaming" | "done" | "stopped" | "error";

export interface GenerationModel {
  name: string;
  provider: GenerationProvider;
  id?: string;
}
export interface GenerationUsage {
  inputTokens?: number;
  cachedTokens?: number;
  outputTokens?: number;
  reasoningTokens?: number;
  ttftMs?: number;
  durationMs?: number;
  tokensPerSecond?: number;
  costUsd?: number;
}
export interface GenerationPricing {
  input: number;
  cachedInput?: number;
  output: number;
}
export interface GenerationSampleRun {
  model: GenerationModel;
  pricing: GenerationPricing;
  inputTokens: number;
  cachedTokens: number;
  outputTokens: number;
  reasoningTokens?: number;
  ttftMs: number;
  durationMs: number;
  failAtTokens?: number;
  error?: string;
}
export interface GenerationFrame {
  model: GenerationModel;
  pricing: GenerationPricing;
  status: GenerationStatus;
  startedAt: number;
  usage: GenerationUsage;
  error?: string;
}
export interface GenerationStatsProps {
  status?: GenerationStatus;
  model?: GenerationModel;
  startedAt?: number;
  usage?: GenerationUsage;
  pricing?: GenerationPricing;
  speedSamples?: number[];
  error?: string;
  onRetry?: () => void;
  variant?: "card" | "inline";
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  note?: ReactNode;
  className?: string;
}
