import type { ReactNode } from "react";

export type PiiType = "name" | "email" | "phone" | "card";
export type PiiRedactionPhase =
  | "idle" | "scanning" | "redacted" | "sending" | "thinking"
  | "streaming" | "restoring" | "done" | "error";

export interface PiiMatch { type: PiiType; start: number; end: number }
export interface PiiEntity extends PiiMatch { value: string; token: string }

export interface PiiRedactionLabels {
  message: string; safePrompt: string; original: string; showOriginal: string;
  you: string; guard: string; restoredReply: string; restored: string;
  withPlaceholders: string; ready: string; scanning: string; sending: string;
  waiting: string; receiving: string; restoring: string; replyRestored: string;
  simulated: string; scan: string; stop: string; send: string; runAgain: string;
  retry: string; reset: string; notScanned: string; checking: string;
  noneFound: string; types: Record<PiiType, string>;
}

export const DEFAULT_LABELS: PiiRedactionLabels = {
  message: "Message", safePrompt: "Safe prompt", original: "Original",
  showOriginal: "Show original", you: "You", guard: "PII guard",
  restoredReply: "Restored reply", restored: "Restored",
  withPlaceholders: "With placeholders", ready: "Ready to scan",
  scanning: "Scanning", sending: "Sending the safe prompt",
  waiting: "Waiting for {model}", receiving: "Receiving the reply",
  restoring: "Restoring your details", replyRestored: "Reply restored",
  simulated: "Simulated", scan: "Scan", stop: "Stop", send: "Send",
  runAgain: "Run again", retry: "Retry", reset: "Reset",
  notScanned: "Not scanned", checking: "Checking", noneFound: "None found",
  types: { name: "Name", email: "Email", phone: "Phone", card: "Card" },
};

export interface PiiRedactionProps {
  defaultMessage?: string;
  editable?: boolean;
  names?: string[];
  detect?: (text: string, signal: AbortSignal) => PiiMatch[] | Promise<PiiMatch[]>;
  send?: (prompt: string, signal: AbortSignal) => Promise<string>;
  model?: { name: string; mark?: ReactNode };
  autoPlay?: boolean;
  showOriginal?: boolean;
  defaultShowOriginal?: boolean;
  onShowOriginalChange?: (show: boolean) => void;
  onRedact?: (result: { prompt: string; entities: PiiEntity[] }) => void;
  onReply?: (reply: { raw: string; restored: string }) => void;
  onPhaseChange?: (phase: PiiRedactionPhase) => void;
  labels?: Partial<PiiRedactionLabels>;
  className?: string;
}
