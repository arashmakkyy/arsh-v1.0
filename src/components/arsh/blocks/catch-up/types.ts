import type { ReactNode } from "react";

export type CatchUpSection = "needs-you" | "decisions" | "shipped" | "fyi";
export type CatchUpSource = "slack" | "linear" | "github" | "gmail";

export interface CatchUpPerson {
  name: string;
  avatar?: string;
}

export interface CatchUpItem {
  id: string;
  section: CatchUpSection;
  source: CatchUpSource;
  text: string;
  context?: string;
  when?: string;
  people?: CatchUpPerson[];
  href?: string;
}

export interface CatchUpRange {
  value: string;
  label: string;
  since?: string;
}

export interface CatchUpLabels {
  catchUpOn?: (label: string) => string;
  reading?: (total: number) => string;
  worthYourTime?: (count: number, total: number) => string;
  allCleared?: (count: number, total: number) => string;
  markAllAsRead?: string;
  markAsRead?: string;
  openItem?: string;
  stop?: string;
  startOver?: string;
  tryAgain?: string;
  allCaughtUp?: string;
  nextDigest?: string;
  sections?: Partial<Record<CatchUpSection, string>>;
  sources?: Partial<Record<CatchUpSource, { name: string; unit: string }>>;
}

export interface CatchUpProps {
  generate?: (range: string, signal: AbortSignal) => Promise<CatchUpItem[]>;
  ranges?: CatchUpRange[];
  range?: string;
  defaultRange?: string;
  onRangeChange?: (range: string) => void;
  counts?: Record<string, Partial<Record<CatchUpSource, number>>>;
  onOpen?: (item: CatchUpItem) => void;
  onMarkRead?: (ids: string[]) => void;
  model?: { name: string; mark?: ReactNode };
  title?: string;
  autoStart?: boolean;
  labels?: CatchUpLabels;
  className?: string;
}

export const SECTION_ORDER: CatchUpSection[] = [
  "needs-you",
  "decisions",
  "shipped",
  "fyi",
];

export const SOURCE_ORDER: CatchUpSource[] = [
  "slack",
  "linear",
  "github",
  "gmail",
];

export const SOURCE_NAMES: Record<CatchUpSource, string> = {
  slack: "Slack",
  linear: "Linear",
  github: "GitHub",
  gmail: "Gmail",
};
