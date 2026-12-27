"use client";

import { BLOCK_MAP, BLOCK_TAGS, DROP, INLINE_MAP, ZWSP, replaceNode, safeUrl } from "./rich-text-editor-helpers";

/** Keeps only the tags the editor understands and drops every attribute except safe link targets. Bold and italic spans from other editors become marks. */
export function sanitizeHtml(html: string) {
  const source = new DOMParser().parseFromString(html, "text/html").body;
  const out = document.createElement("div");
  const convert = (from: Node, into: Node) => {
    from.childNodes.forEach(child => {
      if (child.nodeType === Node.TEXT_NODE) { into.appendChild(document.createTextNode((child as Text).data)); return; }
      if (child.nodeType !== Node.ELEMENT_NODE) return;
      const element = child as HTMLElement;
      if (DROP.has(element.nodeName)) return;
      const style = element.getAttribute("style") ?? "";
      let tag = INLINE_MAP[element.nodeName] ?? BLOCK_MAP[element.nodeName];
      if (element.nodeName === "B" && /font-weight:\s*(normal|[1-4]00)/.test(style)) tag = "";
      if (element.nodeName === "SPAN") tag = /font-weight:\s*(bold|[6-9]00)/.test(style) ? "strong" : /font-style:\s*italic/.test(style) ? "em" : /line-through/.test(style) ? "s" : "";
      if (!tag) { convert(element, into); return; }
      const next = document.createElement(tag);
      if (tag === "a") {
        const href = element.getAttribute("href") ?? "";
        if (!safeUrl(href)) { convert(element, into); return; }
        next.setAttribute("href", href);
      }
      if (tag === "pre") next.textContent = element.textContent ?? "";
      else if (tag !== "br" && tag !== "hr") convert(element, next);
      into.appendChild(next);
    });
  };
  convert(source, out);
  // Inline runs at the top level become paragraphs; whitespace between blocks disappears.
  const fixed = document.createElement("div");
  let run: HTMLElement | null = null;
  Array.from(out.childNodes).forEach(node => {
    const block = node.nodeType === Node.ELEMENT_NODE && BLOCK_TAGS.has(node.nodeName);
    if (block) { run = null; fixed.appendChild(node); return; }
    if (node.nodeType === Node.TEXT_NODE && !(node as Text).data.trim() && !run) return;
    if (!run) { run = document.createElement("p"); fixed.appendChild(run); }
    run.appendChild(node);
  });
  fixed.querySelectorAll("li > p").forEach(paragraph => replaceNode(paragraph, ...Array.from(paragraph.childNodes)));
  // The editor keeps typed whitespace, so formatting whitespace between blocks and list items has to go.
  [fixed, ...Array.from(fixed.querySelectorAll("ul, ol, blockquote, li"))].forEach(parent => Array.from(parent.childNodes).forEach(node => {
    if (isText(node) && !node.data.trim() && (parent === fixed || parent.nodeName === "UL" || parent.nodeName === "OL" || (node.previousSibling && BLOCK_TAGS.has(node.previousSibling.nodeName)) || (node.nextSibling && BLOCK_TAGS.has(node.nextSibling.nodeName)))) node.remove();
  }));
  return fixed.innerHTML;
}

/* ------------------------------------------------------------------------------------------------
 * DOM helpers. Positions are stored as character offsets where every block start and line break
 * counts as one character, so the caret survives any rewrite that keeps the text.
 * ---------------------------------------------------------------------------------------------- */

export const COUNTED = new Set(["P", "H1", "H2", "H3", "LI", "PRE", "BLOCKQUOTE", "DIV"]);

export const isElement = (node: Node | null): node is HTMLElement => !!node && node.nodeType === Node.ELEMENT_NODE;

export const isText = (node: Node | null): node is Text => !!node && node.nodeType === Node.TEXT_NODE;

export function pointToOffset(root: Node, container: Node, offset: number) {
  let count = 0, found = -1;
  const visit = (node: Node) => {
    if (found >= 0) return;
    if (isText(node)) { if (node === container) found = count + offset; else count += node.data.length; return; }
    if (!isElement(node)) return;
    if (node !== root && COUNTED.has(node.nodeName)) count += 1;
    if (node.nodeName === "BR" || node.nodeName === "HR") count += 1;
    const children = node.childNodes;
    for (let index = 0; index < children.length; index++) {
      if (node === container && index === offset) { found = count; return; }
      visit(children[index]!);
      if (found >= 0) return;
    }
    if (node === container) found = count;
  };
  visit(root);
  return found < 0 ? count : found;
}

export function offsetToPoint(root: Node, target: number): [Node, number] {
  let count = 0;
  let result: [Node, number] | null = null;
  const visit = (node: Node) => {
    if (result) return;
    if (isText(node)) {
      if (target <= count + node.data.length) { result = [node, Math.max(0, target - count)]; return; }
      count += node.data.length;
      return;
    }
    if (!isElement(node)) return;
    if (node !== root && COUNTED.has(node.nodeName)) count += 1;
    if (node.nodeName === "BR" || node.nodeName === "HR") {
      if (count === target && node.parentNode) { result = [node.parentNode, Array.prototype.indexOf.call(node.parentNode.childNodes, node)]; return; }
      count += 1;
      return;
    }
    node.childNodes.forEach(visit);
    if (!result && count === target && node !== root && COUNTED.has(node.nodeName)) result = [node, node.childNodes.length];
  };
  visit(root);
  if (result) return result;
  const last = root.lastChild;
  return last && isElement(last) && last.nodeName !== "HR" ? [last, last.childNodes.length] : [root, root.childNodes.length];
}

export type Offsets = { start: number; end: number };

export function readOffsets(root: HTMLElement): Offsets | null {
  const selection = window.getSelection();
  if (!selection?.rangeCount) return null;
  const range = selection.getRangeAt(0);
  if (!root.contains(range.startContainer) || !root.contains(range.endContainer)) return null;
  return { start: pointToOffset(root, range.startContainer, range.startOffset), end: pointToOffset(root, range.endContainer, range.endOffset) };
}

export function writeOffsets(root: HTMLElement, offsets: Offsets | null) {
  const selection = window.getSelection();
  if (!selection) return;
  const range = document.createRange();
  if (!offsets) { range.selectNodeContents(root.lastElementChild ?? root); range.collapse(false); }
  else {
    const [startNode, startOffset] = offsetToPoint(root, offsets.start);
    const [endNode, endOffset] = offsets.end === offsets.start ? [startNode, startOffset] : offsetToPoint(root, offsets.end);
    range.setStart(startNode, startOffset);
    range.setEnd(endNode, endOffset);
  }
  selection.removeAllRanges();
  selection.addRange(range);
}

/** The visible band of the nearest scrolling or clipping ancestor, so floating layers flip before they get cut off. */
export function clipBand(element: HTMLElement) {
  let top = 0, bottom = window.innerHeight;
  for (let node = element.parentElement; node; node = node.parentElement) {
    const style = getComputedStyle(node);
    if (style.overflowY !== "visible" || style.overflowX !== "visible") {
      const rect = node.getBoundingClientRect();
      top = Math.max(top, rect.top);
      bottom = Math.min(bottom, rect.bottom);
    }
  }
  return { top, bottom };
}

export function placeCaret(node: Node, offset: number) {
  const selection = window.getSelection();
  if (!selection) return;
  const range = document.createRange();
  range.setStart(node, offset);
  range.collapse(true);
  selection.removeAllRanges();
  selection.addRange(range);
}

export function placeAtStart(element: HTMLElement) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const first = walker.nextNode();
  if (first) placeCaret(first, 0); else placeCaret(element, 0);
}

/** The nearest block around a node: a paragraph, heading, list item, quote, or code block. */
export function blockAt(root: HTMLElement, node: Node | null): HTMLElement | null {
  let current: Node | null = node;
  while (current && current !== root) {
    if (isElement(current) && COUNTED.has(current.nodeName)) return current;
    current = current.parentNode;
  }
  return null;
}

export const visibleText = (element: Node) => (element.textContent ?? "").replace(ZWSP, "");

export function ensureFilled(element: HTMLElement) {
  if (element.nodeName === "HR") return;
  if (!visibleText(element) && !element.querySelector("br, hr, ul, ol")) element.appendChild(document.createElement("br"));
}

export function textBefore(block: HTMLElement, range: Range) {
  const before = document.createRange();
  before.setStart(block, 0);
  before.setEnd(range.startContainer, range.startOffset);
  return before.toString().replace(ZWSP, "").replace(/\u00a0/g, " ");
}

export function atBlockStart(block: HTMLElement, range: Range) {
  if (!range.collapsed) return false;
  const before = document.createRange();
  before.setStart(block, 0);
  before.setEnd(range.startContainer, range.startOffset);
  return !before.toString().replace(ZWSP, "") && !before.cloneContents().querySelector("br, hr");
}

export function moveChildren(from: Node, to: Node) {
  while (from.firstChild) to.appendChild(from.firstChild);
}

/** Plain text of a block, with line breaks for `<br>`, for moving content into a code block. */
export function plainText(element: HTMLElement) {
  let out = "";
  const walk = (node: Node) => node.childNodes.forEach(child => {
    if (isText(child)) out += child.data.replace(ZWSP, "");
    else if (child.nodeName === "BR") out += "\n";
    else walk(child);
  });
  walk(element);
  return out.replace(/\n$/, "");
}

export function linesToNodes(text: string) {
  const nodes: Node[] = [];
  text.replace(/\n$/, "").split("\n").forEach((line, index) => {
    if (index) nodes.push(document.createElement("br"));
    if (line) nodes.push(document.createTextNode(line));
  });
  return nodes;
}
