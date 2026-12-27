import type { ReactNode } from "react";

/** A single block in the document. `id` must stay stable across edits. */
export interface DocBlock {
  id: string;
  type: "title" | "heading" | "paragraph";
  text: string;
}

/** One change the agent can make. Edits address blocks by `id`. */
export type AgentEdit =
  | { type: "rewrite"; blockId: string; text: string }
  | { type: "insert"; afterId: string; block: DocBlock }
  | { type: "fix"; blockId: string; find: string; replace: string };

export type AgentCursorPhase =
  | "idle"
  | "thinking"
  | "editing"
  | "review"
  | "accepted"
  | "reverted"
  | "stopped"
  | "empty"
  | "error";

/** Sub-step of the edit currently being played. */
export type EditStep = "idle" | "select" | "fade" | "stream" | "flag" | "grow";

export interface StreamingState {
  blockId: string;
  /** Every chunk of the rewrite, rendered up front so the paragraph never reflows while streaming. */
  chunks: string[];
  /** How many leading chunks are visible. */
  shown: number;
}

export interface AgentIdentity {
  name: string;
  /** 24 x 24 mark drawn in `currentColor`. */
  mark?: ReactNode;
  /** Color for the cursor, selection and change tint. */
  color?: string;
}

export interface CollaboratorIdentity {
  name: string;
  avatar?: string;
  color?: string;
}

export interface AgentCursorProps {
  /** The document as title, heading and paragraph blocks with stable ids. */
  blocks?: DocBlock[];
  /** A muted line under the title, such as the owner and a target date. */
  meta?: string;
  /** Edits to play in order. Ignored when `run` is set. */
  edits?: AgentEdit[];
  /** Fetches edits from your agent. The signal aborts when someone presses Stop. */
  run?: (signal: AbortSignal) => Promise<AgentEdit[]>;
  agent?: AgentIdentity;
  collaborator?: CollaboratorIdentity | null;
  /** Starts a run as soon as the card is on screen. Off, the header shows Ask instead. */
  autoPlay?: boolean;
  /** Replays the run after the collaborator accepts, then resets the doc. */
  loop?: boolean;
  /** Playback speed multiplier for cursor travel, streaming and pauses. */
  speed?: number;
  onAccept?: (blocks: DocBlock[]) => void;
  onUndo?: (blocks: DocBlock[]) => void;
  onPhaseChange?: (phase: AgentCursorPhase) => void;
  simulated?: boolean;
  className?: string;
}
