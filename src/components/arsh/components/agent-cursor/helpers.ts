import type { AgentEdit, AgentCursorPhase, DocBlock, EditStep } from "./types";

export function blocksEqual(a: readonly DocBlock[], b: readonly DocBlock[]): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let index = 0; index < a.length; index += 1) {
    const left = a[index];
    const right = b[index];
    if (!left || !right) return false;
    if (left.id !== right.id || left.type !== right.type || left.text !== right.text) return false;
  }
  return true;
}

export function applyEdit(blocks: readonly DocBlock[], edit: AgentEdit): DocBlock[] {
  if (edit.type === "rewrite") {
    return blocks.map((block) => (block.id === edit.blockId ? { ...block, text: edit.text } : block));
  }
  if (edit.type === "fix") {
    if (!edit.find) return [...blocks];
    return blocks.map((block) => {
      if (block.id !== edit.blockId || !block.text.includes(edit.find)) return block;
      return { ...block, text: block.text.replaceAll(edit.find, edit.replace) };
    });
  }
  const next = [...blocks];
  const existing = next.findIndex((block) => block.id === edit.block.id);
  if (existing !== -1) {
    next[existing] = { ...edit.block };
    return next;
  }
  const index = next.findIndex((block) => block.id === edit.afterId);
  const inserted = { ...edit.block };
  if (index === -1) next.push(inserted);
  else next.splice(index + 1, 0, inserted);
  return next;
}

export function applyEdits(blocks: readonly DocBlock[], edits: readonly AgentEdit[]): DocBlock[] {
  return edits.reduce<DocBlock[]>((current, edit) => applyEdit(current, edit), [...blocks]);
}

function isBlock(value: unknown): value is DocBlock {
  if (!value || typeof value !== "object") return false;
  const block = value as Record<string, unknown>;
  return (
    typeof block.id === "string" &&
    typeof block.text === "string" &&
    (block.type === "title" || block.type === "heading" || block.type === "paragraph")
  );
}

export function sanitizeEdits(value: unknown): AgentEdit[] {
  if (!Array.isArray(value)) throw new Error("The run function must resolve to an array of edits.");
  const edits: AgentEdit[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const raw = item as Record<string, unknown>;
    if (raw.type === "rewrite" && typeof raw.blockId === "string" && typeof raw.text === "string") {
      edits.push({ type: "rewrite", blockId: raw.blockId, text: raw.text });
    } else if (raw.type === "insert" && typeof raw.afterId === "string" && isBlock(raw.block)) {
      edits.push({ type: "insert", afterId: raw.afterId, block: raw.block });
    } else if (
      raw.type === "fix" &&
      typeof raw.blockId === "string" &&
      typeof raw.find === "string" &&
      typeof raw.replace === "string"
    ) {
      edits.push({ type: "fix", blockId: raw.blockId, find: raw.find, replace: raw.replace });
    }
  }
  return edits;
}

const CHUNK_SIZES = [4, 3, 6, 5] as const;

/** Splits text into deterministic 3 to 6 word chunks; each chunk after the first keeps its leading space. */
export function chunkText(text: string): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const chunks: string[] = [];
  let cursor = 0;
  let step = 0;
  while (cursor < words.length) {
    const size = CHUNK_SIZES[step % CHUNK_SIZES.length] ?? 4;
    const chunk = words.slice(cursor, cursor + size).join(" ");
    chunks.push(chunks.length === 0 ? chunk : ` ${chunk}`);
    cursor += size;
    step += 1;
  }
  return chunks;
}

export function normalizeSpeed(speed: number): number {
  return Number.isFinite(speed) && speed > 0 ? Math.max(0.1, speed) : 1;
}

/** The block the agent's cursor should target for an edit. */
export function editTargetId(edit: AgentEdit): string {
  return edit.type === "insert" ? edit.afterId : edit.blockId;
}

/** Heading text above the block an edit touches, such as "Goals" for the paragraph under it. */
export function sectionFor(blocks: readonly DocBlock[], edit: AgentEdit | null | undefined): string | undefined {
  if (!edit) return undefined;
  const targetId = edit.type === "insert" ? edit.afterId : edit.blockId;
  const index = blocks.findIndex((block) => block.id === targetId);
  for (let cursor = index; cursor >= 0; cursor -= 1) {
    const block = blocks[cursor];
    if (block?.type === "heading") return block.text;
  }
  return undefined;
}

export function tint(color: string, percent: number): string {
  return `color-mix(in oklab, ${color} ${percent}%, transparent)`;
}

export interface PendingChanges {
  rewrittenIds: string[];
  insertedIds: string[];
  fixed: Array<{ blockId: string; text: string }>;
  flag: { blockId: string; find: string } | null;
}

export const EMPTY_PENDING: PendingChanges = {
  rewrittenIds: [],
  insertedIds: [],
  fixed: [],
  flag: null,
};

/** Changes stay tinted until someone accepts or undoes them. */
export function computePending(
  edits: readonly AgentEdit[],
  editIndex: number,
  editStep: EditStep,
  phase: AgentCursorPhase,
  flag: PendingChanges["flag"],
): PendingChanges {
  if (phase !== "editing" && phase !== "review") return EMPTY_PENDING;
  const rewrittenIds: string[] = [];
  const insertedIds: string[] = [];
  const fixed: Array<{ blockId: string; text: string }> = [];
  let flagged: PendingChanges["flag"] = null;

  const applied =
    phase === "review" ? edits.length : Math.max(0, editIndex) + (editIndex >= 0 && editStep === "idle" ? 1 : 0);
  for (let index = 0; index < applied; index += 1) {
    const edit = edits[index];
    if (!edit) continue;
    if (edit.type === "rewrite") rewrittenIds.push(edit.blockId);
    else if (edit.type === "insert") insertedIds.push(edit.block.id);
    else fixed.push({ blockId: edit.blockId, text: edit.replace });
  }

  if (phase === "editing" && editStep !== "idle") {
    const current = edits[editIndex];
    if (current?.type === "rewrite") rewrittenIds.push(current.blockId);
    else if (current?.type === "insert" && editStep === "grow") insertedIds.push(current.block.id);
    else if (current?.type === "fix" && editStep === "flag" && flag) flagged = flag;
  }

  return { rewrittenIds, insertedIds, fixed, flag: flagged };
}
