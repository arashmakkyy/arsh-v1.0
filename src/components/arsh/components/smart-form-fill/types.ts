import type { ReactNode } from "react";

export interface SmartFormFillField {
  id: string;
  label: string;
  /** Picks the input type; "company" adds a logo slot. */
  kind?: "text" | "email" | "tel" | "company";
  placeholder?: string;
  /** 1 = half row, 2 = full row (default). */
  span?: 1 | 2;
  autoComplete?: string;
}

export interface SmartFormFillValue {
  value: string;
  /** 0 to 1. Below the review threshold the field asks for review. */
  confidence: number;
  /** Exact substring of the pasted text the value came from. */
  source?: string;
  /** Why confidence is low, shown in the footer and aria-description. */
  note?: string;
}

export type SmartFormFillResult = Record<string, SmartFormFillValue>;

export interface SmartFormFillLabels {
  pasteText: string;
  trySample: string;
  fill: string;
  stop: string;
  editText: string;
  reading: string;
  filling: string;
  of: string;
  undo: string;
  review: string;
  checked: string;
  edited: string;
  placeholder: string;
  toRead: string;
  lines: string;
  line: string;
  pasteToFill: string;
  readingLines: string;
  filledFields: string;
  checkFields: string;
  checkBeforeSaving: string;
  leftToReview: string;
  allChecked: string;
  restored: string;
  saved: string;
  saveFailed: string;
  readFailed: string;
  simulated: string;
  sourceLabel: string;
  markCorrect: string;
  filledByAi: string;
  needsReview: string;
  editedAfter: string;
  and: string;
}

export const DEFAULT_LABELS: SmartFormFillLabels = {
  pasteText: "Paste text",
  trySample: "Try sample",
  fill: "Fill",
  stop: "Stop",
  editText: "Edit text",
  reading: "Reading…",
  filling: "Filling",
  of: "of",
  undo: "Undo",
  review: "Review",
  checked: "Checked",
  edited: "Edited",
  placeholder:
    "Paste an email signature, a business card or any messy text.\n\nMaya Okafor\nHead of Partnerships, Stripe\nmaya.okafor@stripe.com",
  toRead: "to read",
  lines: "lines",
  line: "line",
  pasteToFill: "Paste text to fill the form",
  readingLines: "Reading {n} {lines}",
  filledFields: "Filled {n} fields",
  checkFields: "Check the {fields}.",
  checkBeforeSaving: "Check the {fields} before saving.",
  leftToReview: "{n} left to review.",
  allChecked: "All fields checked.",
  restored: "Restored the previous values.",
  saved: "Saved {name}.",
  saveFailed: "Couldn't save. Try again.",
  readFailed: "Couldn't read that text. Try again.",
  simulated: "Simulated, nothing was sent.",
  sourceLabel: "Pasted text with highlighted sources",
  markCorrect: "Mark {field} as correct",
  filledByAi: "Filled by AI with {n}% confidence",
  needsReview: "needs review: {note}",
  editedAfter: "Edited after filling",
  and: "and",
};

export interface SmartFormFillProps {
  fields?: SmartFormFillField[];
  defaultValues?: Record<string, string>;
  onValuesChange?: (values: Record<string, string>) => void;
  extract?: (text: string, signal: AbortSignal) => Promise<SmartFormFillResult>;
  reviewThreshold?: number;
  samples?: { label: string; text: string }[];
  autoPlay?: boolean;
  onFill?: (result: SmartFormFillResult) => void;
  onUndo?: (restored: Record<string, string>) => void;
  onSubmit?: (values: Record<string, string>) => void | Promise<void>;
  resolveLogo?: (company: string) => ReactNode | undefined;
  model?: { name: string; mark?: ReactNode };
  title?: string;
  description?: string;
  submitLabel?: string;
  labels?: Partial<SmartFormFillLabels>;
  className?: string;
}
