import type { CSSProperties, ReactNode } from "react";

export type ConfirmPopoverPhase = "idle" | "confirming" | "working" | "success" | "error";
export type ConfirmPopoverTone = "danger" | "neutral";
export type ConfirmPopoverAlign = "start" | "center" | "end";
export type ConfirmPopoverSide = "bottom" | "top" | "auto";

export interface ConfirmPopoverContext {
  /** Report action progress from 0 to 1; drives the Confirm fill. */
  setProgress: (value: number) => void;
  /** Aborts when the component unmounts. */
  signal: AbortSignal;
}

export interface ConfirmPopoverProps {
  /** The trigger label, such as Delete project. */
  children: ReactNode;
  /** The question, such as Delete Atlas?. It names the dialog. */
  title: ReactNode;
  /** The consequence in one or two short sentences. It describes the dialog. */
  description?: ReactNode;
  /** A plain 16px icon before the trigger label. */
  icon?: ReactNode;
  /** A phrase to type before Confirm unlocks. Matching ignores case and outer spaces. */
  confirmText?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Label on the progress bar while onConfirm runs, followed by the percentage when reported. */
  pendingLabel?: string;
  /** Shown with a check in the button's shape once onConfirm resolves. Keep it short. */
  successLabel?: string;
  errorTitle?: ReactNode;
  retryLabel?: string;
  /** danger tints the trigger; neutral uses the foreground for serious but reversible actions. */
  tone?: ConfirmPopoverTone;
  onConfirm?: (ctx: ConfirmPopoverContext) => void | Promise<unknown>;
  onCancel?: () => void;
  onDone?: () => void;
  onError?: (error: unknown) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onPhaseChange?: (phase: ConfirmPopoverPhase) => void;
  /** Which edge of the button the card keeps. The card shifts to stay 16px inside the window. */
  align?: ConfirmPopoverAlign;
  side?: ConfirmPopoverSide;
  /** Width of the open card in px, never wider than the window less 32px. */
  width?: number;
  /** Milliseconds the success state holds before the button returns to rest. */
  resultDuration?: number;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
}
