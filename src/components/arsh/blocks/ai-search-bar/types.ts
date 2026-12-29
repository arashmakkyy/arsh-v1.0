import type { ReactNode } from "react";

export interface AiSearchResult {
  id: string;
  group: string;
  title: string;
  description?: string;
  meta?: string;
  icon?: ReactNode;
  /** Issue-style status, e.g. "In progress", "Done", "Todo". */
  status?: string;
  href?: string;
}

export interface AiSearchGroup {
  id: string;
  label: string;
  icon?: ReactNode;
  source?: { name: string; mark?: ReactNode };
}

export type AiSearchAnswerEvent =
  | { type: "sources"; ids: string[] }
  | { type: "text"; text: string };

export interface AiSearchAnswerRequest {
  query: string;
  results: AiSearchResult[];
  signal: AbortSignal;
}

export interface AiSearchLabels {
  search: string;
  clearSearch: string;
  recent: string;
  askAi: string;
  askAbout: string;
  answerTitle: string;
  thinking: string;
  writing: string;
  sources: string;
  source: string;
  noSources: string;
  copyAnswer: string;
  closeAnswer: string;
  tryAgain: string;
  navigate: string;
  open: string;
  noMatches: string;
  noMatchesHint: string;
  otherGroup: string;
  recentList: string;
  resultsList: string;
  askList: string;
  opened: string;
  copied: string;
  asking: string;
  answerReady: string;
  answerClosed: string;
  simulatedAnswer: string;
  simulatedOpen: string;
  errorFallback: string;
}

export const DEFAULT_LABELS: AiSearchLabels = {
  search: "Search",
  clearSearch: "Clear search",
  recent: "Recent",
  askAi: "Ask AI",
  askAbout: "Ask AI about",
  answerTitle: "AI answer",
  thinking: "Thinking",
  writing: "Writing",
  sources: "{count} sources",
  source: "{count} source",
  noSources: "No sources",
  copyAnswer: "Copy answer",
  closeAnswer: "Close answer",
  tryAgain: "Try again",
  navigate: "Navigate",
  open: "Open",
  noMatches: "No matches for",
  noMatchesHint: "Try another word, or press {key} to ask AI.",
  otherGroup: "Other",
  recentList: "Recent searches and suggestions",
  resultsList: "Search results",
  askList: "Ask AI",
  opened: "Opened {title}",
  copied: "Copied the answer",
  asking: "Asking AI",
  answerReady: "Answer ready",
  answerClosed: "Answer closed.",
  simulatedAnswer: "Simulated answer.",
  simulatedOpen: "Simulated, nothing was opened.",
  errorFallback: "The assistant is busy. Try again in a moment.",
};

export interface AiSearchBarProps {
  search?: (
    query: string,
    signal: AbortSignal,
  ) => AiSearchResult[] | Promise<AiSearchResult[]>;
  answer?: (
    request: AiSearchAnswerRequest,
  ) => AsyncIterable<AiSearchAnswerEvent>;
  groups?: AiSearchGroup[];
  recent?: string[];
  suggestions?: string[];
  model?: { name: string; mark?: ReactNode };
  placeholder?: string;
  autoPlay?: boolean;
  labels?: Partial<AiSearchLabels>;
  onSelect?: (result: AiSearchResult) => void;
  onAsk?: (query: string) => void;
  className?: string;
}
