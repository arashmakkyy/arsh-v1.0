import type { ReactNode } from "react";

export interface SocialProofEvent {
  /** Stable id, used for keys and callbacks. */
  id: string;
  /** A first name or a company, shown in medium weight. */
  name: string;
  /** What they did, read after the name: "started a Pro trial". */
  action: string;
  /** Short context before the time, such as a city or a seat count. */
  meta?: string;
  /** When it happened. Dates render as Just now, 4 min ago, 2 h ago. */
  time?: Date | number | string;
  /** Portrait URL for a person. */
  avatar?: string;
  /** Company mark, rendered at 18px in the round slot when there is no avatar. */
  logo?: ReactNode;
  /** Check badge with a label. True reads Verified. */
  verified?: boolean | string;
}

export type SocialProofPosition =
  | "inline"
  | "bottom-left"
  | "bottom-right"
  | "top-left"
  | "top-right";

export interface SocialProofToastProps {
  /** The feed, oldest first. */
  events?: SocialProofEvent[];
  /** Milliseconds between toasts; remaining time survives pauses. */
  interval?: number;
  /** Milliseconds before the first toast. */
  initialDelay?: number;
  /** How many toasts stack at once. */
  maxVisible?: number;
  /** How many toasts already show on mount, without an entrance. */
  prefill?: number;
  /** Inline sits in the layout; corners pin to the viewport. */
  position?: SocialProofPosition;
  /** Fans the stack out while hovered or holding focus. */
  expandOnHover?: boolean;
  /** Starts the feed over when it ends. */
  loop?: boolean;
  /** Stops after this many toasts in a session. */
  limit?: number;
  /** Pauses the cycle from outside. */
  paused?: boolean;
  onShow?: (event: SocialProofEvent) => void;
  onDismiss?: (event: SocialProofEvent) => void;
  /** Makes each toast a button. */
  onSelect?: (event: SocialProofEvent) => void;
  /** Accessible name of the region. */
  label?: string;
  className?: string;
}

export function formatRelativeTime(time: Date | number | string): string {
  if (typeof time === "string") return time;
  const then = time instanceof Date ? time.getTime() : time;
  const seconds = Math.max(0, Math.floor((Date.now() - then) / 1000));
  if (seconds < 45) return "Just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return `${days} d ago`;
}
