import type { ReactNode } from "react";

export interface ReasoningStep {
  title?: string;
  text: string;
}

export type ReasoningStatus = "thinking" | "done" | "stopped" | "error";

export interface ReasoningLabels {
  thinking?: string;
  thoughtProcess?: string;
  interrupted?: string;
  stopped?: string;
  done?: string;
  stop?: string;
  retry?: string;
  copy?: string;
  copied?: string;
}

export interface ReasoningBlockProps {
  reasoning?: string | ReasoningStep[];
  status?: ReasoningStatus;
  seconds?: number;
  model?: { name: string; mark?: ReactNode };
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onStop?: () => void;
  onRetry?: () => void;
  error?: string;
  variant?: "card" | "plain";
  labels?: ReasoningLabels;
  className?: string;
}
