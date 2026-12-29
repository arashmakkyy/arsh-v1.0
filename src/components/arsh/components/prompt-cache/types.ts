import type { CSSProperties, ReactNode } from "react";

export interface PromptCacheSegment {
  id: string;
  label: string;
  tokens: number;
  /** Any CSS color. Defaults to the chart series tokens in order. */
  color?: string;
}

export interface PromptCacheRequest {
  message?: string;
  tokens: number;
  /** Simulated seconds since the previous request. */
  gap?: number;
}

export interface PromptCacheModel {
  name: string;
  mark?: ReactNode;
  /** Dollars per million input tokens. */
  inputPrice: number;
  cacheWritePrice: number;
  cacheReadPrice: number;
}

export type PromptCacheKind = "write" | "hit" | "partial";

export interface PromptCacheResult {
  index: number;
  /** Simulated seconds since the round started. */
  time: number;
  kind: PromptCacheKind;
  /** Segment id where prefix matching stopped, for partial hits. */
  breakAt: string | null;
  cachedTokens: number;
  writtenTokens: number;
  processedTokens: number;
  cost: number;
  uncachedCost: number;
  firstToken: number;
  uncachedFirstToken: number;
  changed: boolean;
  cold: boolean;
  message?: string;
}

export interface PromptCacheLabels {
  cache: string;
  empty: string;
  writing: string;
  reading: string;
  expired: string;
  expiresIn: string;
  tokensCached: string;
  input: string;
  cacheWrite: string;
  cacheRead: string;
  perMillion: string;
  processed: string;
  fromCache: string;
  inputCost: string;
  firstToken: string;
  request: string;
  processing: string;
  cacheWriteStatus: string;
  cacheHitStatus: string;
  partialHitStatus: string;
  lowerInputCost: string;
  higherInputCost: string;
  fasterFirstToken: string;
  noRequestsYet: string;
  noCacheHitsYet: string;
  uncached: string;
  onCacheHits: string;
  play: string;
  pause: string;
  sendNext: string;
  reset: string;
  changeSegment: string;
  paused: string;
  playing: string;
  simulationNote: string;
}

export const DEFAULT_LABELS: PromptCacheLabels = {
  cache: "Cache",
  empty: "Empty",
  writing: "Writing",
  reading: "Reading",
  expired: "Expired",
  expiresIn: "Expires in",
  tokensCached: "tokens cached",
  input: "Input",
  cacheWrite: "Cache write",
  cacheRead: "Cache read",
  perMillion: "Per million tokens",
  processed: "Processed",
  fromCache: "From cache",
  inputCost: "Input cost",
  firstToken: "First token",
  request: "Request",
  processing: "Processing",
  cacheWriteStatus: "Cache write",
  cacheHitStatus: "Cache hit",
  partialHitStatus: "Partial hit",
  lowerInputCost: "lower input cost",
  higherInputCost: "higher input cost",
  fasterFirstToken: "faster first token",
  noRequestsYet: "No requests yet",
  noCacheHitsYet: "No cache hits yet",
  uncached: "uncached",
  onCacheHits: "on cache hits",
  play: "Play",
  pause: "Pause",
  sendNext: "Send the next request",
  reset: "Reset",
  changeSegment: "Change the {segment}",
  paused: "Paused.",
  playing: "Playing.",
  simulationNote: "Simulation with sample prices.",
};

export interface PromptCacheProps {
  segments?: PromptCacheSegment[];
  requests?: PromptCacheRequest[];
  model?: PromptCacheModel;
  /** Seconds the cache lives after its last use. */
  ttl?: number;
  /** Id of the segment the change toggle edits; null hides the toggle. */
  changeSegment?: string | null;
  autoPlay?: boolean;
  loop?: boolean;
  speed?: number;
  firstToken?: (tokens: { processed: number; cached: number }) => number;
  onRequest?: (result: PromptCacheResult) => void;
  onExpire?: () => void;
  messageLabel?: string;
  title?: string;
  labels?: Partial<PromptCacheLabels>;
  className?: string;
  style?: CSSProperties;
}

export interface StoryOptions {
  segments: PromptCacheSegment[];
  requests: PromptCacheRequest[];
  model: PromptCacheModel;
  ttl: number;
  changeSegment: string | null;
  autoPlay: boolean;
  loop: boolean;
  speed: number;
  reduced: boolean;
  firstToken: (tokens: { processed: number; cached: number }) => number;
  onRequest?: (result: PromptCacheResult) => void;
  onExpire?: () => void;
}
