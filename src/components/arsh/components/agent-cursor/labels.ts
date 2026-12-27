import type { AgentCursorPhase, AgentEdit, DocBlock } from "./types";

export const ui = {
  stop: "Stop",
  ask: "Ask",
  runAgain: "Run again",
  retry: "Retry",
  undo: "Undo",
  accept: "Accept changes",
  acceptShort: "Accept",
  changes: (count: number) => `${count} change${count === 1 ? "" : "s"}`,
  reviewEdits: "Review edits",
  simulated: "Simulated, nothing was saved",
  edits: (count: number) => `${count} edit${count === 1 ? "" : "s"}`,
  by: (name: string) => `by ${name}`,
} as const;

export interface LabelContext {
  agentName: string;
  editCount: number;
  edit?: AgentEdit | null;
  blockType?: DocBlock["type"];
  /** Heading text above the block being rewritten, such as "Goals". */
  section?: string;
  error?: string | null;
}

function blockNoun(type: DocBlock["type"] | undefined): string {
  if (type === "title") return "title";
  if (type === "heading") return "heading";
  return "paragraph";
}

/** The short status phrase shown in the header while an edit plays. */
export function editAction(edit: AgentEdit, ctx: Pick<LabelContext, "blockType" | "section">): string {
  if (edit.type === "rewrite") return `Rewriting ${ctx.section ?? "paragraph"}`;
  if (edit.type === "insert") return `Adding ${blockNoun(ctx.blockType ?? edit.block.type)}`;
  return "Fixing a typo";
}

function spokenAction(edit: AgentEdit, ctx: Pick<LabelContext, "blockType" | "section">): string {
  if (edit.type === "rewrite") {
    return ctx.section ? `rewriting the ${ctx.section} section` : "rewriting a paragraph";
  }
  if (edit.type === "insert") return `adding a ${blockNoun(ctx.blockType ?? edit.block.type)}`;
  return "fixing a typo";
}

export function statusLabel(phase: AgentCursorPhase, ctx: LabelContext): string {
  switch (phase) {
    case "thinking":
      return "Reading the doc";
    case "editing":
      return ctx.edit ? editAction(ctx.edit, ctx) : "Editing the doc";
    case "review":
      return `${ui.edits(ctx.editCount)} ready for review`;
    case "accepted":
      return `Accepted ${ui.edits(ctx.editCount)}`;
    case "reverted":
      return "Changes undone";
    case "stopped":
      return "Stopped";
    case "empty":
      return "No edits suggested";
    case "error":
      return "Couldn\u2019t finish the edits";
    default:
      return "Ready when you are";
  }
}

export function liveAnnouncement(phase: AgentCursorPhase, ctx: LabelContext, simulated: boolean): string {
  let base: string;
  switch (phase) {
    case "thinking":
      base = `${ctx.agentName} is reading the document.`;
      break;
    case "editing":
      base = ctx.edit
        ? `${ctx.agentName} is ${spokenAction(ctx.edit, ctx)}.`
        : `${ctx.agentName} is editing the document.`;
      break;
    case "review":
      base = `${ui.edits(ctx.editCount)} ready for review.`;
      break;
    case "accepted":
      base = `Accepted ${ui.edits(ctx.editCount)}.`;
      break;
    case "reverted":
      base = "Changes undone.";
      break;
    case "stopped":
      base = "Run stopped.";
      break;
    case "empty":
      base = "No edits were suggested.";
      break;
    case "error":
      base = ctx.error ? `Couldn\u2019t finish the edits. ${ctx.error}` : "Couldn\u2019t finish the edits.";
      break;
    default:
      base = `${ctx.agentName} is ready to edit the document.`;
      break;
  }
  return simulated ? `${base} ${ui.simulated}.` : base;
}
