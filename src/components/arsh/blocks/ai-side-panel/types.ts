import type { ReactNode } from "react";

export type PageBlock =
  | { id: string; kind: "heading"; label?: string; text: string }
  | { id: string; kind: "paragraph"; label?: string; text: string }
  | {
      id: string;
      kind: "table";
      label?: string;
      columns: string[];
      rows: string[][];
    };

export interface PanelPage {
  title: string;
  meta?: string;
  blocks: PageBlock[];
}

export interface PanelSelection {
  blockId: string;
  label: string;
  text: string;
}

export interface PanelChange {
  blockId: string;
  after: PageBlock;
}

export interface AppliedChange extends PanelChange {
  before: PageBlock;
}

export interface PanelRequest {
  prompt: string;
  page: PanelPage;
  selection?: PanelSelection;
  signal: AbortSignal;
}

export interface PanelReply {
  text: string | AsyncIterable<string>;
  change?: PanelChange;
}

export type PanelResponder = (
  request: PanelRequest,
) => PanelReply | Promise<PanelReply>;

export interface AssistantIdentity {
  name?: string;
  model?: string;
  mark?: ReactNode;
}

export type ChangeState = "pending" | "applied" | "discarded" | "undone";
export type TurnStatus = "reading" | "streaming" | "done" | "error" | "stopped";

export interface Turn {
  id: number;
  prompt: string;
  selectionLabel?: string;
  status: TurnStatus;
  /** Words revealed so far, in reveal order. */
  chunks: string[];
  change?: PanelChange;
  /** Block as it was when the change was proposed (diff baseline). */
  changeBefore?: PageBlock;
  changeState?: ChangeState;
  errorDetail?: string;
}
