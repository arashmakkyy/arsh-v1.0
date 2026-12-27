"use client";

import type { ReactNode } from "react";
import type { Transition, Variants } from "motion/react";
import { Heading1, Heading2, Heading3, List, ListOrdered, Minus, Pilcrow, Quote, SquareCode } from "lucide-react";
import { motionTokens } from "./motion";
import { BLOCK_TAGS, ZWSP, appendNodes, insertAfter, insertBefore, replaceNode } from "./rich-text-editor-helpers";
import type { BlockType } from "./rich-text-editor-helpers";
import { ensureFilled, isElement, isText, linesToNodes, moveChildren, plainText, readOffsets, visibleText, writeOffsets } from "./rich-text-editor-helpers-2";
import type { Offsets } from "./rich-text-editor-helpers-2";

export function mergeAdjacentLists(list: HTMLElement) {
  const next = list.nextElementSibling;
  if (next && next.nodeName === list.nodeName) { moveChildren(next, list); next.remove(); }
  const previous = list.previousElementSibling;
  if (previous && previous.nodeName === list.nodeName) { moveChildren(list, previous); list.remove(); return previous as HTMLElement; }
  return list;
}

/** Moves a list item one level out. A top level item leaves the list and becomes a paragraph between its halves. */
export function outdent(item: HTMLElement): HTMLElement {
  const list = item.parentElement!;
  const parentItem = list.parentElement;
  const following: Node[] = [];
  for (let node = item.nextSibling; node; node = node.nextSibling) following.push(node);
  if (parentItem?.nodeName === "LI") {
    if (following.length) {
      const sub = document.createElement(list.nodeName.toLowerCase());
      following.forEach(node => sub.appendChild(node));
      item.appendChild(sub);
    }
    insertAfter(parentItem, item);
    if (!list.children.length) list.remove();
    return item;
  }
  const paragraph = document.createElement("p");
  const nested: Node[] = [];
  Array.from(item.childNodes).forEach(child => { if (child.nodeName === "UL" || child.nodeName === "OL") nested.push(child); else paragraph.appendChild(child); });
  ensureFilled(paragraph);
  const tail = following.length || nested.length ? document.createElement(list.nodeName.toLowerCase()) : null;
  if (tail) {
    nested.forEach(sub => sub.childNodes.length && Array.from(sub.childNodes).forEach(node => tail.appendChild(node)));
    following.forEach(node => tail.appendChild(node));
  }
  insertAfter(list, paragraph);
  if (tail) insertAfter(paragraph, tail);
  item.remove();
  if (!list.children.length) list.remove();
  return paragraph;
}

export function indent(item: HTMLElement) {
  const previous = item.previousElementSibling as HTMLElement | null;
  if (!previous || previous.nodeName !== "LI") return false;
  const listTag = item.parentElement!.nodeName;
  let sub = previous.lastElementChild as HTMLElement | null;
  if (!sub || (sub.nodeName !== "UL" && sub.nodeName !== "OL")) { sub = document.createElement(listTag.toLowerCase()); previous.appendChild(sub); }
  sub.appendChild(item);
  return true;
}

/** Turns one block into another type, keeping its content. Choosing the type a block already has turns it back into a paragraph. */
export function convertBlock(block: HTMLElement, type: Exclude<BlockType, "hr">): HTMLElement {
  if (block.nodeName === "LI") {
    const list = block.parentElement!;
    if (type === "ul" || type === "ol") {
      if (list.nodeName.toLowerCase() === type) return outdent(block);
      const swapped = document.createElement(type);
      moveChildren(list, swapped);
      replaceNode(list, swapped);
      return block;
    }
    const paragraph = outdent(block);
    return paragraph.nodeName === "P" && type !== "p" ? convertBlock(paragraph, type) : paragraph;
  }
  if (type === "ul" || type === "ol") {
    const item = document.createElement("li");
    if (block.nodeName === "PRE") appendNodes(item, ...linesToNodes(block.textContent ?? "")); else moveChildren(block, item);
    ensureFilled(item);
    const list = document.createElement(type);
    list.appendChild(item);
    replaceNode(block, list);
    mergeAdjacentLists(list);
    return item;
  }
  const tag = block.nodeName.toLowerCase() === type ? "p" : type;
  const next = document.createElement(tag);
  if (tag === "pre") next.textContent = plainText(block);
  else if (block.nodeName === "PRE") appendNodes(next, ...linesToNodes(block.textContent ?? ""));
  else moveChildren(block, next);
  ensureFilled(next);
  replaceNode(block, next);
  return next;
}

/** Makes sure a paragraph follows a block the caret cannot type after, such as a rule or a code block at the end. */
export function paragraphAfter(block: Element) {
  const next = block.nextElementSibling;
  if (next && next.nodeName === "P") return next as HTMLElement;
  const paragraph = document.createElement("p");
  paragraph.appendChild(document.createElement("br"));
  insertAfter(block, paragraph);
  return paragraph;
}

/** Repairs what browsers leave behind: styled spans from merges, stray inline content at the top level, and an empty root. */
export function tidy(root: HTMLElement) {
  const loose = Array.from(root.childNodes).some(node => (isText(node) && node.data.trim()) || (isElement(node) && !BLOCK_TAGS.has(node.nodeName)));
  const dirty = loose || !root.firstChild || root.querySelector("span, font, [style], div, b, i, strike");
  if (!dirty) return;
  const offsets = readOffsets(root);
  root.querySelectorAll("[style]").forEach(element => {
    const style = element.getAttribute("style") ?? "";
    if (element.nodeName === "SPAN" && /font-weight:\s*(bold|[6-9]00)/.test(style)) replaceNode(element, Object.assign(document.createElement("strong"), { innerHTML: element.innerHTML }));
    else element.removeAttribute("style");
  });
  const rename = (selector: string, tag: string) => root.querySelectorAll(selector).forEach(element => {
    const next = document.createElement(tag);
    moveChildren(element, next);
    replaceNode(element, next);
  });
  rename("b", "strong");
  rename("i", "em");
  rename("strike", "s");
  rename(":scope > div", "p");
  root.querySelectorAll("span, font, div").forEach(element => replaceNode(element, ...Array.from(element.childNodes)));
  let run: HTMLElement | null = null;
  Array.from(root.childNodes).forEach(node => {
    if (isElement(node) && BLOCK_TAGS.has(node.nodeName)) { run = null; return; }
    if (isText(node) && !node.data.trim() && !run) { node.remove(); return; }
    if (!run) { run = document.createElement("p"); insertBefore(node, run); }
    run.appendChild(node);
  });
  if (!root.firstChild) root.innerHTML = "<p><br></p>";
  if (root.contains(document.activeElement) || document.activeElement === root) writeOffsets(root, offsets);
}

/** A clean copy for output: canonical tags, no attributes but links, no invisible helpers, no trailing empty lines. */
export function cleanClone(root: HTMLElement) {
  const clone = root.cloneNode(true) as HTMLElement;
  clone.querySelectorAll("*").forEach(element => {
    Array.from(element.attributes).forEach(attribute => { if (!(element.nodeName === "A" && attribute.name === "href")) element.removeAttribute(attribute.name); });
  });
  const walker = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT);
  const empty: Text[] = [];
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    node.data = node.data.replace(ZWSP, "");
    if (!node.data) empty.push(node);
  }
  empty.forEach(node => node.remove());
  clone.querySelectorAll("p, h1, h2, h3, li, blockquote").forEach(block => {
    const last = block.lastChild;
    if (last?.nodeName === "BR" && visibleText(block)) last.remove();
  });
  clone.querySelectorAll("pre").forEach(pre => { pre.textContent = (pre.textContent ?? "").replace(/\n$/, ""); });
  while (clone.lastElementChild && clone.lastElementChild.nodeName !== "HR" && !visibleText(clone.lastElementChild) && clone.children.length > 1) clone.lastElementChild.remove();
  return clone;
}

export function plainOutput(clone: HTMLElement) {
  return Array.from(clone.querySelectorAll("p, h1, h2, h3, li, blockquote, pre")).filter(block => !block.querySelector("p, li")).map(block => (block.textContent ?? "").trim()).filter(Boolean).join("\n");
}

/* ------------------------------------------------------------------------------------------------
 * Component
 * ---------------------------------------------------------------------------------------------- */

export interface RichTextValue {
  html: string;
  markdown: string;
  text: string;
  empty: boolean;
}

export interface RichTextEditorHandle {
  focus: () => void;
  getHTML: () => string;
  getMarkdown: () => string;
  getText: () => string;
  setHTML: (html: string) => void;
  setMarkdown: (markdown: string) => void;
  clear: () => void;
  undo: () => void;
  redo: () => void;
  element: HTMLDivElement | null;
}

export type Formats = { bold: boolean; italic: boolean; strike: boolean; code: boolean; link: string | null; block: string };

export type SlashItem = { type: BlockType; label: string; hint: string; keywords: string; icon: ReactNode };

export type Slash = { node: Text; offset: number; query: string; x: number; y: number; above: boolean; max: number };

export type Snapshot = { html: string; selection: Offsets | null; kind: "type" | "command"; at: number };

export const icon = { size: 16, strokeWidth: 1.75, "aria-hidden": true } as const;

export const SLASH_ITEMS: SlashItem[] = [
  { type: "p", label: "Text", hint: "", keywords: "paragraph plain body", icon: <Pilcrow {...icon} /> },
  { type: "h1", label: "Heading 1", hint: "#", keywords: "title h1 large", icon: <Heading1 {...icon} /> },
  { type: "h2", label: "Heading 2", hint: "##", keywords: "subtitle h2 section", icon: <Heading2 {...icon} /> },
  { type: "h3", label: "Heading 3", hint: "###", keywords: "h3 small", icon: <Heading3 {...icon} /> },
  { type: "ul", label: "Bulleted list", hint: "-", keywords: "bullet unordered ul points", icon: <List {...icon} /> },
  { type: "ol", label: "Numbered list", hint: "1.", keywords: "ordered ol steps numbers", icon: <ListOrdered {...icon} /> },
  { type: "blockquote", label: "Quote", hint: ">", keywords: "blockquote citation callout", icon: <Quote {...icon} /> },
  { type: "pre", label: "Code block", hint: "```", keywords: "pre snippet monospace", icon: <SquareCode {...icon} /> },
  { type: "hr", label: "Divider", hint: "---", keywords: "rule hr line separator", icon: <Minus {...icon} /> },
];

export const { spring, duration, ease, blur } = motionTokens;

export const enter = [...ease.enter] as [number, number, number, number];

export const standard = [...ease.standard] as [number, number, number, number];

export const physical = (visualDuration: number, bounce: number): Transition => {
  const root = 2 * Math.PI / (visualDuration * 1.2);
  return { type: "spring", stiffness: root * root, damping: 2 * (1 - bounce) * root, mass: 1 };
};

export const MORPH = physical(spring.morph.visualDuration, 0), GLIDE = physical(spring.morph.visualDuration, 0), GROW = physical(spring.smooth.visualDuration, 0);

export const TRAVEL = 18;

export const faceVariants: Variants = {
  hidden: (direction: number) => ({ opacity: 0, x: direction * TRAVEL, filter: `blur(${blur.subtle}px)` }),
  shown: { opacity: 1, x: 0, filter: "blur(0px)", transition: { x: MORPH, opacity: { duration: motionTokens.duration.standard, ease: enter, delay: .03 }, filter: { duration: motionTokens.duration.standard, ease: enter, delay: .03 } } },
  gone: (direction: number) => ({ opacity: 0, x: direction * -TRAVEL, filter: `blur(${blur.subtle}px)`, transition: { x: MORPH, opacity: { duration: motionTokens.duration.instant, ease: standard }, filter: { duration: motionTokens.duration.instant, ease: standard } } }),
};
