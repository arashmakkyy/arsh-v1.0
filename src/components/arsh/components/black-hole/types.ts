import type { CSSProperties, ReactNode } from "react";

export interface BlackHoleOptions {
  /** Where the hole opens, in viewport coordinates. Defaults to the centre of the targets. */
  origin?: { x: number; y: number };
  /** Length of the effect in seconds. The reverse runs a little faster. */
  duration?: number;
}

export interface BlackHoleHandle {
  /** Pull the elements in. They stay hidden afterwards; remove them from your data when the promise resolves. */
  swallow: (targets: Element[], options?: BlackHoleOptions) => Promise<void>;
  /** Reverse of swallow. Call in a layout effect right after the items are back in the DOM. */
  release: (targets: Element[], options?: BlackHoleOptions) => Promise<void>;
}

export interface BlackHoleProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}
