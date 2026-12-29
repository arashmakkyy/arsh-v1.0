import type { ReactNode } from "react";

export interface EnrichColumnRow {
  id: string;
  name: string;
  domain?: string;
  /** Real brand mark, rendered at 16px. */
  logo?: ReactNode;
}

export interface EnrichColumnDefinition {
  name: string;
  prompt: string;
}

export interface EnrichColumnSource {
  label: string;
  href: string;
}

export type EnrichCellStatus = "idle" | "queued" | "running" | "done" | "failed";

export interface EnrichColumnCell {
  status: EnrichCellStatus;
  value?: string;
  source?: EnrichColumnSource;
  /** Short failure reason, shown after the Failed label. */
  error?: string;
  /** Live activity label while running, e.g. "Searching the web". */
  activity?: string;
}

export interface EnrichContext {
  prompt: string;
  column: EnrichColumnDefinition;
  signal: AbortSignal;
  attempt: number;
  setActivity: (text: string) => void;
}

export type EnrichFn = (
  row: EnrichColumnRow,
  context: EnrichContext,
) => Promise<{ value: string; source?: EnrichColumnSource }>;

export interface EnrichColumnModel {
  name: string;
  detail?: string;
  mark?: ReactNode;
}

export interface EnrichColumnLabels {
  company: string;
  runColumn: string;
  rerunColumn: string;
  stop: string;
  notRun: string;
  queued: string;
  failed: string;
  retry: string;
  rows: string;
  notRunYet: string;
  doneOf: string;
  failedCount: string;
  columnName: string;
  prompt: string;
  savingReruns: string;
  cancel: string;
  saveAndRun: string;
}

export const DEFAULT_LABELS: EnrichColumnLabels = {
  company: "Company",
  runColumn: "Run column",
  rerunColumn: "Re-run column",
  stop: "Stop",
  notRun: "Not run",
  queued: "Queued",
  failed: "Failed",
  retry: "Retry",
  rows: "rows",
  notRunYet: "Not run yet",
  doneOf: "done",
  failedCount: "failed",
  columnName: "Column name",
  prompt: "Prompt",
  savingReruns: "Saving re-runs every row",
  cancel: "Cancel",
  saveAndRun: "Save and run",
};
