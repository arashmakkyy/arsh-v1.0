import type { CSSProperties, ReactNode } from "react";

export interface ReasoningThought {
  id?: string;
  label: string;
  text?: string;
  score?: number;
  children?: ReasoningThought[];
}

export interface ReasoningTreeLabels {
  question: string;
  depth: string;
  keptCount: string;
  bestOf: string;
  beamWidth: string;
  ready: string;
  reading: string;
  proposing: string;
  proposed: string;
  scoring: string;
  scoredStatus: string;
  keeping: string;
  keptStatus: string;
  answerFound: string;
  play: string;
  pause: string;
  replay: string;
  step: string;
  restart: string;
  playback: string;
  treeLabel: string;
  score: string;
  notScored: string;
  scored: string;
  kept: string;
  pruned: string;
  bestPath: string;
  answer: string;
  answerAnnouncement: string;
}

export const DEFAULT_LABELS: ReasoningTreeLabels = {
  question: "Question",
  depth: "Depth {depth}",
  keptCount: "{kept} of {total} kept",
  bestOf: "Best of {total}",
  beamWidth: "Beam width",
  ready: "Ready",
  reading: "Reading the question",
  proposing: "Proposing {count} thoughts",
  proposed: "Proposed {count} thoughts",
  scoring: "Scoring {count} thoughts",
  scoredStatus: "Scored {count} thoughts",
  keeping: "Keeping the best {count}",
  keptStatus: "Kept the best {count}",
  answerFound: "Answer found",
  play: "Play",
  pause: "Pause",
  replay: "Replay",
  step: "Step",
  restart: "Restart",
  playback: "Playback",
  treeLabel: "Thought tree for: {question}",
  score: "Score {score}",
  notScored: "Not scored yet",
  scored: "Scored",
  kept: "Kept",
  pruned: "Pruned",
  bestPath: "On the best path",
  answer: "Answer",
  answerAnnouncement: "Answer found with a score of {score}: {text}",
};

export interface ReasoningTreeProps {
  question?: string;
  questionDetail?: string;
  thoughts?: ReasoningThought[];
  beamWidth?: number;
  defaultBeamWidth?: number;
  onBeamWidthChange?: (beamWidth: number) => void;
  seed?: number;
  autoPlay?: boolean;
  loop?: boolean;
  speed?: number;
  controls?: boolean;
  model?: { name: string; mark?: ReactNode } | null;
  title?: string;
  accent?: string;
  onAnswer?: (result: {
    answer: ReasoningThought;
    path: ReasoningThought[];
    beamWidth: number;
  }) => void;
  labels?: Partial<ReasoningTreeLabels>;
  className?: string;
  style?: CSSProperties;
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}
