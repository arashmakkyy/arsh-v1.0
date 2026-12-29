import type { ReactNode } from "react";

export type AnswerBlock =
  | { type: "paragraph" | "heading"; text: string }
  | { type: "list"; ordered?: boolean; items: string[] }
  | { type: "table"; columns: string[]; rows: string[][] }
  | { type: "code"; code: string; language?: string; filename?: string };

export interface AnswerSource {
  id: string;
  title: string;
  site: string;
  domain: string;
  url: string;
  date?: string;
  snippet?: string;
  icon?: ReactNode;
}

export interface AnswerModel {
  id: string;
  name: string;
  mark?: ReactNode;
}

export type AnswerMode = "answer" | "retry" | "concise" | "detailed" | "model";

export interface AnswerRequest {
  question: string;
  mode: AnswerMode;
  model: AnswerModel;
  previous?: string;
  signal: AbortSignal;
}

export type AnswerEvent =
  | { type: "reasoning"; text: string }
  | { type: "sources"; sources: AnswerSource[] }
  | { type: "thought"; seconds: number }
  | { type: "text"; text: string }
  | { type: "done"; tokens?: number; seconds?: number; followUps?: string[] };

export interface AnswerFeedback {
  value: "up" | "down" | null;
  reason?: string;
  question: string;
  answer: string;
  model: AnswerModel;
  version: number;
}

export interface AiAnswerProps {
  question?: string;
  answer?: AnswerBlock[];
  sources?: AnswerSource[];
  reasoning?: string;
  usage?: { tokens?: number; thoughtSeconds?: number; seconds?: number };
  followUps?: string[];
  suggestions?: string[];
  title?: string;
  model?: AnswerModel;
  models?: AnswerModel[];
  respond?: (request: AnswerRequest) => AsyncIterable<AnswerEvent>;
  onFeedback?: (feedback: AnswerFeedback) => void;
  onFollowUp?: (question: string) => void;
  onShare?: (info: {
    question: string;
    answer: string;
    version?: number;
  }) => string | Promise<string>;
  labels?: Partial<AiAnswerLabels>;
  className?: string;
}

export interface AiAnswerLabels {
  newThread: string;
  share: string;
  thinking: string;
  thoughtFor: string;
  waitingThought: string;
  sources: string;
  source: string;
  related: string;
  askFollowUp: string;
  askAnything: string;
  send: string;
  stop: string;
  copyAnswer: string;
  copied: string;
  regenerate: string;
  tryAgain: string;
  moreConcise: string;
  moreDetailed: string;
  switchModel: string;
  answerAgainWith: string;
  goodResponse: string;
  badResponse: string;
  copyShareLink: string;
  linkCopied: string;
  whatWentWrong: string;
  feedbackReasons: string[];
  tokens: string;
  version: string;
  previousVersion: string;
  nextVersion: string;
  emptyTitle: string;
  emptyBody: string;
  writing: string;
  answerReady: string;
  answerStopped: string;
  stoppedNote: string;
  errorNote: string;
  sampleLinkNote: string;
  feedbackSent: string;
  versionShown: string;
}

export const DEFAULT_LABELS: AiAnswerLabels = {
  newThread: "New thread",
  share: "Share",
  thinking: "Thinking",
  thoughtFor: "Thought for {seconds}s",
  waitingThought: "Waiting for the first thought",
  sources: "{count} sources",
  source: "Source {n}: {title}, {site}",
  related: "Related",
  askFollowUp: "Ask a follow-up",
  askAnything: "Ask anything",
  send: "Send",
  stop: "Stop",
  copyAnswer: "Copy answer",
  copied: "Copied",
  regenerate: "Regenerate",
  tryAgain: "Try again",
  moreConcise: "More concise",
  moreDetailed: "More detailed",
  switchModel: "Switch model",
  answerAgainWith: "Answer again with",
  goodResponse: "Good response",
  badResponse: "Bad response",
  copyShareLink: "Copy share link",
  linkCopied: "Link copied",
  whatWentWrong: "What went wrong?",
  feedbackReasons: [
    "Not accurate",
    "Out of date",
    "Missing a source",
    "Too long",
    "Did not answer the question",
  ],
  tokens: "{count} tokens",
  version: "{current} / {total}",
  previousVersion: "Previous version",
  nextVersion: "Next version",
  emptyTitle: "What do you want to know?",
  emptyBody:
    "Answers stream in with their sources, and every citation points to the sentence it supports.",
  writing: "Writing the answer",
  answerReady: "Answer ready",
  answerStopped: "Answer stopped",
  stoppedNote: "You stopped this answer.",
  errorNote: "Something went wrong while writing this answer.",
  sampleLinkNote: "Sample link copied. Wire onShare to copy a real link.",
  feedbackSent: "Feedback sent",
  versionShown: "Showing version {version}",
};

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}
