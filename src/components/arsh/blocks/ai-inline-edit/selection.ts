export interface SelectionInfo {
  para: number;
  start: number;
  end: number;
  text: string;
  rect: { x: number; y: number; width: number; height: number };
}

export function paraIndexOf(node: Node | null): number {
  let el: Node | null = node;
  while (el && !(el instanceof HTMLElement && el.dataset.para !== undefined)) {
    el = el.parentNode;
  }
  return el instanceof HTMLElement ? Number(el.dataset.para) : -1;
}

function offsetInPara(paraEl: HTMLElement, node: Node, offset: number): number {
  const range = document.createRange();
  range.selectNodeContents(paraEl);
  range.setEnd(node, offset);
  const clone = range.cloneContents();
  clone.querySelectorAll("[data-ghost]").forEach((ghost) => ghost.remove());
  return clone.textContent?.length ?? 0;
}

export function readSelection(root: HTMLElement): SelectionInfo | null {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return null;
  const range = selection.getRangeAt(0);
  if (!root.contains(range.commonAncestorContainer)) return null;
  const para = paraIndexOf(range.startContainer);
  if (para < 0) return null;
  const paraEl = root.querySelector<HTMLElement>(`[data-para="${para}"]`);
  if (!paraEl) return null;
  const start = offsetInPara(paraEl, range.startContainer, range.startOffset);
  const endPara = paraIndexOf(range.endContainer);
  const end =
    endPara === para
      ? offsetInPara(paraEl, range.endContainer, range.endOffset)
      : (paraEl.textContent?.length ?? start);
  const rect = range.getBoundingClientRect();
  const rootRect = root.getBoundingClientRect();
  return {
    para,
    start: Math.min(start, end),
    end: Math.max(start, end),
    text: "",
    rect: {
      x: rect.x - rootRect.x,
      y: rect.y - rootRect.y,
      width: rect.width,
      height: rect.height,
    },
  };
}

export function growToWords(text: string, start: number, end: number): [number, number] {
  let s = start;
  let e = end;
  while (s > 0 && !/\s/.test(text[s - 1]!)) s--;
  while (e < text.length && !/\s/.test(text[e]!)) e++;
  while (s < e && /\s/.test(text[s]!)) s++;
  while (e > s && /\s/.test(text[e - 1]!)) e--;
  return [s, e];
}

export function sentenceAround(text: string, caret: number): [number, number] {
  let s = caret;
  while (s > 0 && !/[.!?]\s/.test(text.slice(s - 2, s))) s--;
  let e = caret;
  while (e < text.length && !/[.!?]/.test(text[e]!)) e++;
  if (e < text.length) e++;
  return growToWords(text, s, e);
}

export function setCaret(root: HTMLElement, para: number, offset: number) {
  const el = root.querySelector<HTMLElement>(`[data-para="${para}"]`);
  if (!el) return;
  el.focus();
  const selection = window.getSelection();
  if (!selection) return;
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let remaining = offset;
  let node = walker.nextNode();
  while (node) {
    const parent = node.parentElement;
    if (parent?.dataset.ghost !== undefined) {
      node = walker.nextNode();
      continue;
    }
    const length = node.textContent?.length ?? 0;
    if (remaining <= length) {
      selection.setBaseAndExtent(node, remaining, node, remaining);
      return;
    }
    remaining -= length;
    node = walker.nextNode();
  }
  selection.selectAllChildren(el);
  selection.collapseToEnd();
}

export function selectRange(root: HTMLElement, para: number, start: number, end: number) {
  const el = root.querySelector<HTMLElement>(`[data-para="${para}"]`);
  if (!el) return;
  el.focus();
  const selection = window.getSelection();
  if (!selection) return;
  const points: Array<[Node, number]> = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let seen = 0;
  let node = walker.nextNode();
  const locate = (target: number): [Node, number] | null => {
    seen = 0;
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let current = walk.nextNode();
    while (current) {
      if (current.parentElement?.dataset.ghost === undefined) {
        const length = current.textContent?.length ?? 0;
        if (target <= seen + length) return [current, target - seen];
        seen += length;
      }
      current = walk.nextNode();
    }
    return null;
  };
  void walker;
  void node;
  const from = locate(start);
  const to = locate(end);
  if (from && to) {
    points.push(from, to);
    selection.setBaseAndExtent(from[0], from[1], to[0], to[1]);
  }
}
