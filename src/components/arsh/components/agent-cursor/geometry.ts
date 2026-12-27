/** Live line-box and cursor-target measurements in layer coordinates. */

export interface LineRect {
  /** Distance from the layer's inline-start edge to the line's inline-start edge. */
  x0: number;
  /** Distance from the layer's inline-start edge to the line's inline-end edge. */
  x1: number;
  y: number;
  height: number;
}

export interface CursorAnchor {
  /** Logical inline offset from the layer's inline-start edge. */
  x: number;
  y: number;
  flipX: boolean;
  flipY: boolean;
}

interface LayerBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
  rtl: boolean;
}

interface RectLike {
  left: number;
  right: number;
  top: number;
  height: number;
}

const TAG_ROOM = 96;
const TAG_HEIGHT = 56;

function readBox(layer: HTMLElement): LayerBox {
  const rect = layer.getBoundingClientRect();
  return {
    left: rect.left,
    right: rect.right,
    top: rect.top,
    bottom: rect.bottom,
    width: rect.width,
    height: rect.height,
    rtl: getComputedStyle(layer).direction === "rtl",
  };
}

function toLogical(rect: RectLike, box: LayerBox): LineRect {
  const y = rect.top - box.top;
  return box.rtl
    ? { x0: box.right - rect.right, x1: box.right - rect.left, y, height: rect.height }
    : { x0: rect.left - box.left, x1: rect.right - box.left, y, height: rect.height };
}

export function findBlockElement(scope: ParentNode | null, id: string): HTMLElement | null {
  if (!scope) return null;
  const nodes = scope.querySelectorAll<HTMLElement>("[data-block-id]");
  for (const node of nodes) if (node.dataset.blockId === id) return node;
  return null;
}

/** Line boxes for a block, merged per visual line and converted to logical layer coordinates. */
export function blockLines(blockEl: HTMLElement | null, layer: HTMLElement | null): LineRect[] {
  if (!blockEl || !layer) return [];
  const box = readBox(layer);
  const range = document.createRange();
  const raw: Array<{ left: number; right: number; top: number; bottom: number }> = [];
  // Walk text nodes so the block wrapper's own box is never counted as a line.
  const walker = document.createTreeWalker(blockEl, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim()) continue;
    range.selectNodeContents(node);
    for (const rect of Array.from(range.getClientRects())) {
      if (rect.width > 0.5 && rect.height > 0.5) {
        raw.push({ left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom });
      }
    }
  }
  if (raw.length === 0) return [];
  const sorted = raw.sort((a, b) => a.top - b.top || a.left - b.left);
  const merged: typeof raw = [];
  for (const rect of sorted) {
    const last = merged[merged.length - 1];
    const center = (rect.top + rect.bottom) / 2;
    const height = rect.bottom - rect.top;
    if (last && Math.abs(center - (last.top + last.bottom) / 2) < Math.min(height, last.bottom - last.top) * 0.5) {
      last.left = Math.min(last.left, rect.left);
      last.right = Math.max(last.right, rect.right);
      last.top = Math.min(last.top, rect.top);
      last.bottom = Math.max(last.bottom, rect.bottom);
    } else {
      merged.push({ ...rect });
    }
  }
  return merged.map((line) =>
    toLogical({ left: line.left, right: line.right, top: line.top, height: line.bottom - line.top }, box),
  );
}

function anchorFromLine(line: LineRect, box: LayerBox, at: "start" | "end"): CursorAnchor {
  const x = at === "start" ? line.x0 : line.x1;
  const y = line.y + Math.min(2, line.height * 0.25);
  return {
    x,
    y,
    flipX: x > box.width - TAG_ROOM,
    flipY: y > box.height - TAG_HEIGHT,
  };
}

export function blockAnchor(
  blockEl: HTMLElement | null,
  layer: HTMLElement | null,
  at: "start" | "end" | "firstEnd",
): CursorAnchor | null {
  if (!blockEl || !layer) return null;
  const lines = blockLines(blockEl, layer);
  const line = at === "firstEnd" ? lines[0] : at === "start" ? lines[0] : lines[lines.length - 1];
  if (!line) return null;
  const box = readBox(layer);
  return anchorFromLine(line, box, at === "start" ? "start" : "end");
}

/** Anchor at the end of a flagged word, falling back to the block end. */
export function wordAnchor(blockEl: HTMLElement | null, layer: HTMLElement | null): CursorAnchor | null {
  if (!blockEl || !layer) return null;
  const flag = blockEl.querySelector<HTMLElement>(".arsh-agent-cursor-flag");
  if (!flag) return blockAnchor(blockEl, layer, "end");
  const box = readBox(layer);
  const rect = flag.getBoundingClientRect();
  const line = toLogical({ left: rect.left, right: rect.right, top: rect.top, height: rect.height }, box);
  return anchorFromLine(line, box, "end");
}

/** Park the agent cursor at the inline-end bottom corner of its avatar. */
export function avatarAnchor(markEl: HTMLElement | null, layer: HTMLElement | null): CursorAnchor | null {
  if (!markEl || !layer) return null;
  const box = readBox(layer);
  const rect = markEl.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  const edge = box.rtl ? box.right - rect.left : rect.right - box.left;
  const x = Math.max(4, Math.min(box.width - 4, edge - 2));
  const y = rect.bottom - box.top - 6;
  return { x, y, flipX: x > box.width - TAG_ROOM, flipY: y > box.height - TAG_HEIGHT };
}
