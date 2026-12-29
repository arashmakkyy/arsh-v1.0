import type { ReactNode, Ref } from "react";

export type GhostTextStatus = "idle" | "loading" | "ready" | "error";

export type SuggestFn = (
  text: string,
  signal: AbortSignal,
) => string | null | Promise<string | null> | AsyncIterable<string>;

export interface GhostTextHandle {
  focus: () => void;
  acceptAll: () => void;
  acceptWord: () => void;
  dismiss: () => void;
  request: () => void;
  getState: () => { status: GhostTextStatus; suggestion: string; streaming: boolean };
}

export interface GhostTextProps {
  suggest?: SuggestFn;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  delay?: number;
  minLength?: number;
  multiline?: boolean;
  variant?: "field" | "plain";
  rows?: number;
  maxRows?: number;
  placeholder?: string;
  label?: ReactNode;
  footer?: ReactNode;
  model?: { name: string; mark?: ReactNode };
  hint?: boolean;
  onAccept?: (accepted: string, mode: "all" | "word") => void;
  onDismiss?: (suggestion: string) => void;
  onStatusChange?: (status: GhostTextStatus) => void;
  disabled?: boolean;
  name?: string;
  id?: string;
  autoFocus?: boolean;
  "aria-label"?: string;
  notice?: string;
  ref?: Ref<GhostTextHandle>;
  className?: string;
}
