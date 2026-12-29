import type { ReactNode } from "react";

export type TldrMode = "full" | "summary" | "points";
export type TldrLength = 1 | 2 | 3 | 4 | 5;

export interface TldrParagraph {
  id: string;
  text: string;
}

export interface TldrArticle {
  title: string;
  paragraphs: TldrParagraph[];
  source?: { name: string; mark?: ReactNode };
  author?: { name: string; avatar?: string };
  date?: string;
  readingTime?: string;
}

export interface TldrKeyPoint {
  text: string;
  source: string;
}

export interface TldrRequest {
  mode: "summary" | "points";
  length: TldrLength;
  targetWords: number;
  pointCount: number;
  article: TldrArticle;
  signal: AbortSignal;
}

export type TldrStreamEvent =
  | { type: "text"; text: string }
  | { type: "point"; source: string };

export type TldrSummarize = (
  request: TldrRequest,
) => AsyncIterable<TldrStreamEvent> | Promise<string | TldrKeyPoint[]>;

export interface TldrLabels {
  full: string;
  summary: string;
  keyPoints: string;
  length: string;
  modeGroup: string;
  thinking: string;
  writing: string;
  stopped: string;
  failed: string;
  stop: string;
  tryAgain: string;
  regenerate: string;
  copySummary: string;
  copyKeyPoints: string;
  copied: string;
  showInArticle: string;
  empty: string;
  errorTitle: string;
  words: (count: number) => string;
  points: (count: number) => string;
  targetWords: (count: number) => string;
  jumpTo: (index: number, text: string) => string;
  summarizingWith: (model: string) => string;
  summaryReady: (words: number) => string;
  pointsReady: (count: number) => string;
  savedSummary: string;
  savedPoints: string;
  stoppedAnnouncement: string;
  simulatedNote: string;
  minRead: (minutes: number) => string;
}

export const DEFAULT_TLDR_LABELS: TldrLabels = {
  full: "Full",
  summary: "Summary",
  keyPoints: "Key points",
  length: "Length",
  modeGroup: "Reading mode",
  thinking: "Thinking",
  writing: "Writing",
  stopped: "Stopped",
  failed: "Failed",
  stop: "Stop",
  tryAgain: "Try again",
  regenerate: "Regenerate",
  copySummary: "Copy summary",
  copyKeyPoints: "Copy key points",
  copied: "Copied",
  showInArticle: "Show in article",
  empty: "Nothing to summarize yet.",
  errorTitle: "Couldn’t summarize this article",
  words: (count) => `${count} words`,
  points: (count) => `${count} points`,
  targetWords: (count) => `~${count} words`,
  jumpTo: (index, text) => `Jump to paragraph ${index}: ${text}`,
  summarizingWith: (model) => `Summarizing with ${model}`,
  summaryReady: (words) => `Summary ready, ${words} words`,
  pointsReady: (count) => `${count} key points ready`,
  savedSummary: "Showing the saved summary.",
  savedPoints: "Showing the saved key points.",
  stoppedAnnouncement: "Stopped. What arrived is kept.",
  simulatedNote: "Simulated, nothing was sent.",
  minRead: (minutes) => `${minutes} min read`,
};

export interface TldrToggleProps {
  article?: TldrArticle;
  summarize?: TldrSummarize;
  model?: { name: string; mark?: ReactNode };
  mode?: TldrMode;
  defaultMode?: TldrMode;
  onModeChange?: (mode: TldrMode) => void;
  length?: TldrLength;
  defaultLength?: TldrLength;
  onLengthChange?: (length: TldrLength) => void;
  onComplete?: (result: {
    mode: "summary" | "points";
    length: TldrLength;
    text: string;
    points?: TldrKeyPoint[];
    words: number;
  }) => void;
  onJump?: (paragraphId: string) => void;
  autoPlay?: boolean;
  simulated?: boolean;
  labels?: Partial<TldrLabels>;
  className?: string;
}

export const TLDR_TARGET_WORDS: Record<TldrLength, number> = {
  1: 35,
  2: 60,
  3: 85,
  4: 100,
  5: 130,
};

export const TLDR_POINT_COUNTS: Record<TldrLength, number> = {
  1: 3,
  2: 4,
  3: 5,
  4: 6,
  5: 7,
};
