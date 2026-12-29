import type { CSSProperties, ReactNode } from "react";

export interface CodeSuggestionHunk {
  id: string;
  /** Zero-based line in the original code where the change starts. */
  start: number;
  /** Original lines replaced (default 0 = pure insert before `start`). */
  remove?: number;
  /** New lines (empty = pure delete). */
  insert?: string[];
  summary?: string;
}

export type CodeSuggestionStatus = "thinking" | "streaming" | "ready" | "error";
export type CodeSuggestionDecision = "accepted" | "rejected";

export interface CodeSuggestionLabels {
  accept: string;
  reject: string;
  acceptAll: string;
  rejectAll: string;
  stop: string;
  regenerate: string;
  retry: string;
  added: string;
  removed: string;
  changesToReview: (count: number) => string;
  noChanges: string;
  applied: (accepted: number, rejected: number) => string;
  reading: (fileName: string) => string;
  writing: string;
  simulated: string;
}

export const DEFAULT_LABELS: CodeSuggestionLabels = {
  accept: "Accept",
  reject: "Reject",
  acceptAll: "Accept all",
  rejectAll: "Reject all",
  stop: "Stop",
  regenerate: "Regenerate",
  retry: "Retry",
  added: "Added:",
  removed: "Removed:",
  changesToReview: n => `${n} change${n === 1 ? "" : "s"} to review`,
  noChanges: "No changes needed",
  applied: (a, r) =>
    a > 0 && r > 0
      ? `${a} accepted, ${r} rejected`
      : a > 0
        ? `${a} change${a === 1 ? "" : "s"} applied`
        : `${r} change${r === 1 ? "" : "s"} rejected`,
  reading: fileName => `Reading ${fileName}`,
  writing: "Writing changes",
  simulated: "Simulated, nothing was written to disk",
};

export interface CodeSuggestionProps {
  code?: string;
  hunks?: CodeSuggestionHunk[];
  status?: CodeSuggestionStatus;
  instruction?: string;
  model?: { name: string; mark?: ReactNode } | null;
  fileName?: string;
  filePath?: string;
  fileMark?: ReactNode | null;
  error?: string;
  labels?: Partial<CodeSuggestionLabels>;
  autoPlay?: boolean;
  shortcuts?: boolean;
  maxCodeHeight?: number;
  onDecision?: (hunk: CodeSuggestionHunk, decision: CodeSuggestionDecision, code: string) => void;
  onResolve?: (result: { code: string; accepted: string[]; rejected: string[] }) => void;
  onStop?: () => void;
  onRegenerate?: () => void;
  className?: string;
  style?: CSSProperties;
}
