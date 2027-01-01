import type { CSSProperties, ReactNode } from "react";

export interface SpoilerDustProps {
  /** Your own content with Spoiler elements anywhere inside it. Leave it out to render the sample conversation. */
  children?: ReactNode;
  /** Multiplies how many dust grains cover each spoiler, from about 0.4 to 1.6. */
  density?: number;
  /** Multiplies how fast the dust drifts and twinkles. */
  speed?: number;
  /** Freezes the drift and twinkle. Reveals, hides, and the pointer still move the dust. */
  paused?: boolean;
  /** Color of your own messages in the sample conversation. Defaults to the accent. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

export interface SpoilerProps {
  /** The hidden content: a few words inline, or a block such as an image when media is set. */
  children?: ReactNode;
  /** Controlled revealed state. Changing it from outside plays the reveal or hide from the center. */
  revealed?: boolean;
  /** Initial state when uncontrolled. */
  defaultRevealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
  /** Covers a block, such as an image, with a frosted veil under the dust instead of hiding words. */
  media?: boolean;
  /** What is hidden, used as "Reveal <label>" for the accessible name and in announcements. */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

/** Internal registration a Spoiler hands to the scope's dust engine. */
export interface SpoilerEntry {
  id: number;
  el: HTMLElement;
  media: boolean;
  label: string;
  revealed: boolean;
  /** Word spans (text spoilers) whose opacity/blur ride the reveal wave. */
  words: HTMLElement[];
  /** Frosted veil element (media spoilers) whose mask the loop writes. */
  veil: HTMLElement | null;
}

export interface SpoilerScope {
  register: (entry: SpoilerEntry) => () => void;
  /** Record a toggle origin (root-relative px) so the wave starts at the tap. */
  setOrigin: (id: number, x: number, y: number) => void;
  /** Play the reveal/hide wave for a spoiler whose state just changed. */
  playToggle: (id: number, revealed: boolean) => void;
  announce: (message: string) => void;
  /** Suppress per-spoiler announcements briefly (batch changes announce once). */
  suppressAnnouncements: () => void;
  announcementsSuppressed: () => boolean;
  accent?: string;
}
