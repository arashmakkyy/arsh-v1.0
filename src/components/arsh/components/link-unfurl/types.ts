import type { CSSProperties, ReactNode } from "react";

export interface LinkUnfurlPreview {
  /** The address this preview belongs to; samples resolve by matching it. */
  url: string;
  /** Site or app name shown in the card header and on the sample button. */
  site: string;
  title: string;
  description?: string;
  /** Preview image (Open Graph ratio). Decoded before the card opens. */
  image?: string;
  imageAlt?: string;
  /** Square favicon: an image URL or a rendered brand mark. */
  favicon?: string | ReactNode;
  /** Optional media length badge over the image, e.g. "2:51:06". */
  duration?: string;
}

export interface LinkUnfurlMessage {
  /** Message text with every link written out as its address. */
  text: string;
  /** Previews that resolved before sending, in message order. */
  previews: LinkUnfurlPreview[];
}

export interface LinkUnfurlProps {
  /** Accessible name of the message field. */
  label?: string;
  placeholder?: string;
  defaultValue?: string;
  /**
   * Sample links offered as buttons under the field; the built-in resolver
   * answers with their previews. Once a sample is in the message its button
   * shows or collapses its card. Pass an empty array to hide them.
   */
  samples?: LinkUnfurlPreview[];
  /**
   * Fetches the preview for a pasted address. Return null when there is
   * none; the link then stays in the text without a card and can be clicked
   * to try again. Without it, samples resolve by address and other links get
   * a plain preview built from the address after a simulated fetch.
   */
  resolve?: (url: string, signal: AbortSignal) => Promise<LinkUnfurlPreview | null>;
  /** Unfurls a card as soon as its preview resolves. Default true. */
  autoExpand?: boolean;
  /** Pastes the first sample when the composer scrolls into view. Default true. */
  autoPlay?: boolean;
  /** Multiplier for the morph and the simulated fetch. Default 1. */
  speed?: number;
  /** Opens and folds cards instantly and turns autoplay off. */
  paused?: boolean;
  /** Color of an unfurled link and its tie to its card. */
  accent?: string;
  sendLabel?: string;
  onSend?: (message: LinkUnfurlMessage) => void | Promise<unknown>;
  className?: string;
  style?: CSSProperties;
}

export type LinkStatus = "loading" | "ready" | "failed";

export interface LinkState {
  id: string;
  url: string;
  status: LinkStatus;
  preview?: LinkUnfurlPreview;
  open: boolean;
  closing: boolean;
  /** Chip rectangle relative to the card lane, for the unroll morph. */
  origin?: { x: number; y: number; w: number };
}

export type Segment =
  | { kind: "text"; id: string; value: string }
  | { kind: "link"; id: string };
