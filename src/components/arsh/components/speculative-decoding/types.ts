import type { CSSProperties } from "react";

export interface DecodeToken {
  /** Token text with its leading space, as tokenizers emit it. */
  text: string;
  /** How likely the draft model guesses this token, 0 to 1. */
  ease?: number;
  /** What the draft proposes instead when it misses. */
  miss?: string;
}

export interface DecodeRound {
  /** Tokens the draft model proposed, in order. */
  draft: string[];
  /** How many were accepted from the start. */
  accepted: number;
  /** The target model's own token that ends the round. */
  target: string;
}

export interface DecodeStats {
  passes: number;
  drafted: number;
  accepted: number;
  tokens: number;
  /** Share of drafted tokens accepted, 0 to 1. */
  acceptance: number;
  tokensPerPass: number;
  /** Speedup counting draft time at the given draft cost. */
  speedup: number;
}

export interface SpeculativeDecodingLabels {
  output: string;
  speculative: string;
  targetOnly: string;
  pass: string;
  passes: string;
  faster: string;
  accepted: string;
  tokensPerPass: string;
  draftLength: string;
  tokens: string;
  compare: string;
  play: string;
  pause: string;
  restart: string;
  retry: string;
  proposes: string;
  checks: string;
  doneIn: string;
  targetWriting: string;
  draftedSummary: string;
  passesSummary: string;
  roundSummary: string;
  acceptedAll: string;
  acceptedSome: string;
  acceptedNone: string;
  loading: string;
  errorFallback: string;
  times: string;
  percent: string;
  playing: string;
  paused: string;
  restarted: string;
  comparing: string;
  notComparing: string;
  lengthChanged: string;
  finished: string;
}

export const DEFAULT_LABELS: SpeculativeDecodingLabels = {
  output: "Output",
  speculative: "Speculative",
  targetOnly: "Target only",
  pass: "pass",
  passes: "passes",
  faster: "Faster",
  accepted: "Accepted",
  tokensPerPass: "Tokens per pass",
  draftLength: "Draft length",
  tokens: "tokens",
  compare: "Compare target only",
  play: "Play",
  pause: "Pause",
  restart: "Restart",
  retry: "Retry",
  proposes: "{draft} proposes {count} tokens",
  checks: "{target} checks all {count} in one pass",
  doneIn: "Done in {passes} target passes",
  targetWriting: "Target still writing",
  draftedSummary: "{drafted} tokens drafted, {accepted} accepted",
  passesSummary: "{passes} passes for {tokens} tokens",
  roundSummary: "Round {round}. Draft proposed {draft}. {verdict}",
  acceptedAll: "Target accepted {accepted} and added {target}.",
  acceptedSome: "{accepted} of {count} accepted, target fixes the {position}",
  acceptedNone: "None accepted, target writes {target}.",
  loading: "Loading the run",
  errorFallback: "The run could not be loaded.",
  times: "{value} times",
  percent: "{value} percent",
  playing: "Playing.",
  paused: "Paused.",
  restarted: "Restarted.",
  comparing: "Comparing with the target alone.",
  notComparing: "Comparison off.",
  lengthChanged:
    "Draft length {length} tokens. Expected acceptance {acceptance} percent, {speedup} times faster.",
  finished:
    "Done. {tokens} tokens in {passes} target passes, {speedup} times faster than the target alone.",
};

export interface SpeculativeDecodingProps {
  tokens?: DecodeToken[];
  rounds?: DecodeRound[];
  draftLength?: number;
  defaultDraftLength?: number;
  onDraftLengthChange?: (length: number) => void;
  compare?: boolean;
  defaultCompare?: boolean;
  onCompareChange?: (compare: boolean) => void;
  autoplay?: boolean;
  seed?: number;
  draftCost?: number;
  passDuration?: number;
  title?: string;
  draftLabel?: string;
  draftDetail?: string;
  targetLabel?: string;
  targetDetail?: string;
  status?: "ready" | "loading" | "error";
  error?: string;
  onRetry?: () => void;
  onComplete?: (stats: DecodeStats) => void;
  labels?: Partial<SpeculativeDecodingLabels>;
  className?: string;
  style?: CSSProperties;
}

const t = (text: string, ease = 1, miss?: string): DecodeToken => ({ text, ease, miss });

export const sampleTokens: DecodeToken[] = [
  t("Your"), t(" preview"), t(" deploy", 0, " build"), t(" finished"), t(" in"),
  t(" 42", 0, " 38"), t(" seconds"), t(","), t(" and"), t(" all"), t(" 318"),
  t(" checks"), t(" passed"), t(","), t(" so"), t(" the"), t(" branch", 0, " pull"),
  t(" is"), t(" ready"), t(" to"), t(" merge"), t("."),
];
