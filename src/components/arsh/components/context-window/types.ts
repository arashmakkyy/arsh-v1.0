import type { ReactNode } from "react";

export type ContextCategory = "system" | "tools" | "files" | "summary" | "messages";
export type ContextPart = ContextCategory | "free" | "reserved";

export interface ContextModel {
  id: string;
  name: string;
  /** Context window size in tokens. */
  window: number;
  /** Tokens held back for the model's reply. */
  reserve: number;
  /** Brand mark rendered in the model menu and trigger. */
  mark?: ReactNode;
  /** Optional accent override for the messages cells. */
  color?: string;
}

export interface ContextItem {
  id: string;
  category: ContextCategory;
  label: string;
  tokens: number;
}

export interface ContextTurn {
  label: string;
  tokens: number;
}

export interface ContextCompaction {
  folded: number;
  summary: number;
  before: number;
  after: number;
  automatic: boolean;
}

export interface ContextWindowLabels {
  ofTokens: string;
  used: string;
  free: string;
  model: string;
  changeModel: string;
  eachCell: string;
  compactsAt: string;
  system: string;
  tools: string;
  files: string;
  summary: string;
  messages: string;
  freePart: string;
  reserved: string;
  noneYet: string;
  send: string;
  attach: string;
  compact: string;
  sent: string;
  attached: string;
  compacted: string;
  nothingToCompact: string;
  switched: string;
}

export const DEFAULT_LABELS: ContextWindowLabels = {
  ofTokens: "of {window} tokens",
  used: "used",
  free: "free",
  model: "Model",
  changeModel: "Change model",
  eachCell: "Each cell is {cell} tokens",
  compactsAt: "Compacts at {percent}%",
  system: "System prompt",
  tools: "Tools",
  files: "Files and memory",
  summary: "Summary",
  messages: "Messages",
  freePart: "Free",
  reserved: "Reserved for output",
  noneYet: "None yet",
  send: "Send",
  attach: "Attach",
  compact: "Compact",
  sent: "Sent “{label}” · +{tokens}",
  attached: "Attached {label} · +{tokens}",
  compacted: "Compacted {folded} of messages into a {summary} summary",
  nothingToCompact: "Nothing to compact yet",
  switched: "Switched to {name} · {window} window",
};
