"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { htmlToMarkdown, insertAfter, normalizeUrl, replaceNode } from "./rich-text-editor-helpers";
import { blockAt, clipBand, ensureFilled, isElement, isText, placeAtStart, placeCaret, readOffsets, visibleText, writeOffsets } from "./rich-text-editor-helpers-2";
import { SLASH_ITEMS, cleanClone, convertBlock, paragraphAfter, plainOutput } from "./rich-text-editor-helpers-3";
import type { BlockType } from "./rich-text-editor-helpers";
import type { SlashItem } from "./rich-text-editor-helpers-3";
import { useRichTextEditor1 } from "./rich-text-editor-hook";

export function useRichTextEditor2(params: Record<string, any>) {
  const { autoFocus, busy, callbacks, defaultMarkdown, defaultValue, dragging, editorRef, face, history, lastEmitted, linkDraft, readOnly, rootRef, setAnnounce, setBar, setEmpty, setFace, setFormats, setLinkDraft, setSlash, setSlashActive, slash, slashActive, value } = params;
const faceRef = useRef(face);
  const slashRef = useRef(slash);
  const savedRange = useRef<Range | null>(null);
  const linkInputRef = useRef<HTMLInputElement>(null);
  const hinted = useRef<HTMLElement | null>(null);
  useEffect(() => { faceRef.current = face; }, [face]);
  useEffect(() => { slashRef.current = slash; }, [slash]);

  /* Output and history. */
  const emit = useCallback(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const clone = cleanClone(editor);
    const html = clone.innerHTML;
    const text = plainOutput(clone);
    const isEmpty = !text && !clone.querySelector("hr");
    lastEmitted.current = html;
    setEmpty(isEmpty);
    callbacks.current.onChange?.({ html, markdown: htmlToMarkdown(clone), text, empty: isEmpty });
  }, []);

  const reportHistory = useCallback(() => {
    const { stack, index } = history.current;
    callbacks.current.onHistoryChange?.({ canUndo: index > 0, canRedo: index < stack.length - 1 });
  }, []);

  const { load, record, redo, run, shortcut, sync, undo } = useRichTextEditor1({ autoFocus, busy, defaultMarkdown, defaultValue, dragging, editorRef, emit, faceRef, hinted, history, lastEmitted, readOnly, reportHistory, rootRef, setAnnounce, setBar, setFormats, setSlash, slashRef, value });

  const openSlashIfTyped = useCallback((data: string | null) => {
    const editor = editorRef.current, root = rootRef.current;
    const selection = window.getSelection();
    if (data !== "/" || !editor || !root || !selection?.rangeCount) return;
    const range = selection.getRangeAt(0);
    const node = range.startContainer;
    if (!range.collapsed || !isText(node) || node.parentElement?.closest("pre, code")) return;
    const offset = range.startOffset - 1;
    if (node.data[offset] !== "/" || (offset > 0 && !/[\s\u00a0\u200b]/.test(node.data[offset - 1]!))) return;
    const mark = document.createRange();
    mark.setStart(node, offset);
    mark.setEnd(node, offset + 1);
    const rect = mark.getBoundingClientRect(), box = root.getBoundingClientRect();
    const band = clipBand(root);
    const above = band.bottom - rect.bottom < 330 && rect.top - band.top > band.bottom - rect.bottom;
    const room = above ? rect.top - band.top - 12 : band.bottom - rect.bottom - 12;
    setSlash({ node, offset, query: "", x: Math.max(0, Math.min(rect.left - box.left - 8, box.width - 244)), y: above ? rect.top - box.top - 6 : rect.bottom - box.top + 6, above, max: Math.max(150, room) });
    setSlashActive(0);
    setBar(null);
  }, []);

  const slashResults = useMemo(() => {
    const query = slash?.query.trim().toLowerCase() ?? "";
    if (!query) return SLASH_ITEMS;
    return SLASH_ITEMS.filter((item: any) => `${item.label} ${item.keywords}`.toLowerCase().split(/\s+/).some((word: any) => word.startsWith(query)) || item.label.toLowerCase().includes(query));
  }, [slash?.query]);
  const slashIndex = Math.min(slashActive, Math.max(0, slashResults.length - 1));
  const slashOpen = !!slash && slashResults.length > 0;

  const applyBlock = useCallback((type: BlockType, target?: HTMLElement | null) => {
    const editor = editorRef.current as HTMLElement | null;
    const selection = window.getSelection();
    if (!editor || !selection?.rangeCount) return;
    const range = selection.getRangeAt(0);
    const offsets = readOffsets(editor);
    const block = target ?? blockAt(editor, range.startContainer);
    if (!block) return;
    if (type === "hr") {
      const top = block.nodeName === "LI" ? block.closest("ul, ol")! : block;
      const rule = document.createElement("hr");
      if (!visibleText(block) && block.nodeName !== "LI") replaceNode(block, rule); else insertAfter(top, rule);
      placeAtStart(paragraphAfter(rule));
      return;
    }
    // Several selected blocks turn together; if every one already has the type, they all turn back into paragraphs.
    const blocks = range.collapsed ? [block] : Array.from(editor.querySelectorAll<HTMLElement>("p, h1, h2, h3, li, blockquote, pre")).filter((candidate: any) => range.intersectsNode(candidate) && !candidate.querySelector("p, li"));
    const current = (candidate: HTMLElement) => candidate.nodeName === "LI" ? candidate.parentElement!.nodeName.toLowerCase() : candidate.nodeName.toLowerCase();
    const allSame = blocks.every((candidate: any) => current(candidate) === type);
    blocks.forEach((candidate: any) => {
      if (allSame) convertBlock(candidate, type);
      else if (current(candidate) !== type) convertBlock(candidate, type);
    });
    writeOffsets(editor, offsets);
    if (type === "pre") {
      const pre = blockAt(editor, window.getSelection()?.anchorNode ?? null);
      if (pre && !pre.nextElementSibling) paragraphAfter(pre);
    }
  }, []);

  const chooseSlash = (item: SlashItem | undefined) => {
    const open = slashRef.current;
    const editor = editorRef.current;
    if (!item || !open || !editor) return;
    const selection = window.getSelection();
    const caret = selection?.rangeCount && selection.getRangeAt(0).startContainer === open.node ? selection.getRangeAt(0).startOffset : open.offset + 1 + open.query.length;
    setSlash(null);
    run(() => {
      open.node.deleteData(open.offset, Math.max(1, caret - open.offset));
      const block = blockAt(editor, open.node);
      placeCaret(open.node, open.offset);
      if (block) { ensureFilled(block); applyBlock(item.type, block); }
    });
    setAnnounce(`${item.label} added`);
  };

  /* Inline marks and links. */
  const toggleMark = (mark: "bold" | "italic" | "strike" | "code") => run(() => {
    const editor = editorRef.current!;
    const selection = window.getSelection();
    if (!selection?.rangeCount) return;
    const range = selection.getRangeAt(0);
    if (mark !== "code") { document.execCommand("styleWithCSS", false, "false"); document.execCommand(mark === "strike" ? "strikeThrough" : mark); return; }
    const startElement = isElement(range.startContainer) ? range.startContainer : range.startContainer.parentElement;
    const code = startElement?.closest("code");
    if (code && editor.contains(code) && !code.closest("pre")) {
      const text = document.createTextNode(code.textContent ?? "");
      replaceNode(code, text);
      const next = document.createRange();
      next.selectNodeContents(text);
      selection.removeAllRanges();
      selection.addRange(next);
      return;
    }
    if (range.collapsed || blockAt(editor, range.startContainer) !== blockAt(editor, range.endContainer)) return;
    const element = document.createElement("code");
    element.textContent = range.toString();
    range.deleteContents();
    range.insertNode(element);
    const next = document.createRange();
    next.selectNodeContents(element);
    selection.removeAllRanges();
    selection.addRange(next);
  });

  const openLink = () => {
    const editor = editorRef.current;
    const selection = window.getSelection();
    if (!editor || !selection?.rangeCount) return;
    let range = selection.getRangeAt(0);
    const startElement = isElement(range.startContainer) ? range.startContainer : range.startContainer.parentElement;
    const existing = startElement?.closest("a");
    if (existing && editor.contains(existing)) {
      range = document.createRange();
      range.selectNodeContents(existing);
      selection.removeAllRanges();
      selection.addRange(range);
    }
    if (range.collapsed) return;
    savedRange.current = range.cloneRange();
    setLinkDraft(existing?.getAttribute("href") ?? "");
    setFace("link");
    faceRef.current = "link";
    sync();
    requestAnimationFrame(() => linkInputRef.current?.focus({ preventScroll: true }));
  };

  const closeLink = (focusEditor: any = true) => {
    setFace("format");
    faceRef.current = "format";
    const editor = editorRef.current, range = savedRange.current;
    savedRange.current = null;
    if (focusEditor && editor && range) {
      editor.focus({ preventScroll: true });
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
    sync();
  };

  const applyLink = (remove: any = false) => {
    const range = savedRange.current;
    const editor = editorRef.current;
    const url = normalizeUrl(linkDraft);
    if (!range || !editor) { closeLink(); return; }
    editor.focus({ preventScroll: true });
    const selection = window.getSelection()!;
    selection.removeAllRanges();
    selection.addRange(range);
    run(() => {
      const startElement = isElement(range.startContainer) ? range.startContainer : range.startContainer.parentElement;
      const existing = startElement?.closest("a");
      if (remove || !url) {
        if (existing && editor.contains(existing)) replaceNode(existing, ...Array.from(existing.childNodes));
        else document.execCommand("unlink");
        return;
      }
      if (existing && editor.contains(existing) && range.toString() === existing.textContent) { existing.setAttribute("href", url); return; }
      if (blockAt(editor, range.startContainer) !== blockAt(editor, range.endContainer)) { document.execCommand("createLink", false, url); return; }
      const contents = range.extractContents();
      contents.querySelectorAll("a").forEach((anchor: any) => replaceNode(anchor, ...Array.from((anchor as Element).childNodes)));
      const anchor = document.createElement("a");
      anchor.setAttribute("href", url);
      anchor.appendChild(contents);
      range.insertNode(anchor);
      const after = document.createRange();
      after.setStartAfter(anchor);
      after.collapse(true);
      selection.removeAllRanges();
      selection.addRange(after);
    });
    savedRange.current = null;
    setFace("format");
    faceRef.current = "format";
    setBar(null);
    setAnnounce(remove || !url ? "Link removed" : "Link added");
  };
  return { applyBlock, applyLink, chooseSlash, closeLink, emit, faceRef, linkInputRef, load, openLink, openSlashIfTyped, record, redo, run, savedRange, shortcut, slashIndex, slashOpen, slashRef, slashResults, sync, toggleMark, undo };
}
