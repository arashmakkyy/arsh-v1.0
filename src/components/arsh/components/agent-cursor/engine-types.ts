import type { PendingChanges } from "./helpers";
import type { AgentCursorPhase, AgentEdit, DocBlock, EditStep, StreamingState } from "./types";

export interface EngineOptions {
  blocks?: DocBlock[];
  edits: AgentEdit[];
  run?: (signal: AbortSignal) => Promise<AgentEdit[]>;
  autoPlay: boolean;
  loop: boolean;
  speed: number;
  reduced: boolean;
  simulated: boolean;
  agentName: string;
  inView: boolean;
  engaged: boolean;
  measureLines: (blockId: string) => number;
  onAccept?: (blocks: DocBlock[]) => void;
  onUndo?: (blocks: DocBlock[]) => void;
  onPhaseChange?: (phase: AgentCursorPhase) => void;
}

export interface AgentCursorEngine {
  phase: AgentCursorPhase;
  doc: DocBlock[];
  edits: AgentEdit[];
  editIndex: number;
  editStep: EditStep;
  streaming: StreamingState | null;
  pending: PendingChanges;
  error: string | null;
  live: { seq: number; text: string };
  start: () => void;
  stop: () => void;
  accept: () => void;
  undo: () => void;
}
