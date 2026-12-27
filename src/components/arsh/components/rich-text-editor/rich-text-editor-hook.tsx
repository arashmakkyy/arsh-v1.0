"use client";

import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { insertAfter, markdownToHtml, replaceNode } from "./rich-text-editor-helpers";
import { blockAt, clipBand, ensureFilled, isElement, isText, placeAtStart, placeCaret, readOffsets, sanitizeHtml, textBefore, visibleText, writeOffsets } from "./rich-text-editor-helpers-2";
import { convertBlock, paragraphAfter, tidy } from "./rich-text-editor-helpers-3";
import type { BlockType } from "./rich-text-editor-helpers";
import type { Formats, Snapshot } from "./rich-text-editor-helpers-3";

export function useRichTextEditor1(params: Record<string, any>) {
  const { autoFocus, busy, defaultMarkdown, defaultValue, dragging, editorRef, emit, faceRef, hinted, history, lastEmitted, readOnly, reportHistory, rootRef, setAnnounce, setBar, setFormats, setSlash, slashRef, value } = params;
const record = useCallback((kind: Snapshot["kind"], boundary: any = false) => {
    const editor = editorRef.current;
    if (!editor) return;
    const snap: Snapshot = { html: editor.innerHTML.replace(/ data-hint=""/g, ""), selection: readOffsets(editor), kind, at: Date.now() };
    const state = history.current;
    const top = state.stack[state.index];
    if (top && top.html === snap.html) { top.selection = snap.selection; return; }
    if (kind === "type" && top?.kind === "type" && state.index > 0 && snap.at - top.at < 1000 && !boundary) {
      state.stack[state.index] = { ...snap, at: top.at };
    } else {
      state.stack = state.stack.slice(0, state.index + 1);
      state.stack.push(snap);
      if (state.stack.length > 300) state.stack.shift();
      state.index = state.stack.length - 1;
    }
    reportHistory();
  }, [reportHistory]);

  const restore = useCallback((snap: Snapshot) => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.innerHTML = snap.html;
    hinted.current = null;
    editor.focus({ preventScroll: true });
    writeOffsets(editor, snap.selection);
    emit();
    reportHistory();
  }, [emit, reportHistory]);

  const undo = useCallback(() => {
    const state = history.current;
    if (state.index <= 0) return;
    state.index -= 1;
    setSlash(null);
    restore(state.stack[state.index]!);
    setAnnounce("Undone");
  }, [restore]);
  const redo = useCallback(() => {
    const state = history.current;
    if (state.index >= state.stack.length - 1) return;
    state.index += 1;
    setSlash(null);
    restore(state.stack[state.index]!);
    setAnnounce("Redone");
  }, [restore]);

  /* Selection driven chrome: block hint, active formats, the slash query, and the toolbar. */
  const sync = useCallback(() => {
    const editor = editorRef.current, root = rootRef.current;
    if (!editor || !root || busy.current) return;
    const selection = window.getSelection();
    const inside = !!selection?.rangeCount && editor.contains(selection.anchorNode);
    const range = inside ? selection!.getRangeAt(0) : null;

    const block = range ? blockAt(editor, range.startContainer) : null;
    const hint = range?.collapsed && block && !visibleText(block) && block.nodeName !== "PRE" ? block : null;
    if (hinted.current !== hint) {
      hinted.current?.removeAttribute("data-hint");
      hint?.setAttribute("data-hint", "");
      hinted.current = hint;
    }

    if (!range) {
      if (faceRef.current !== "link") setBar(null);
      setSlash(null);
      return;
    }

    const start = isElement(range.startContainer) ? range.startContainer : range.startContainer.parentElement;
    const within = (selector: string) => { const found = start?.closest(selector); return !!found && editor.contains(found); };
    const anchor = start?.closest("a");
    const listItem = block?.nodeName === "LI" ? block.parentElement?.nodeName.toLowerCase() ?? "ul" : null;
    const next: Formats = {
      bold: within("strong, b"), italic: within("em, i"), strike: within("s, strike, del"),
      code: within("code") && !within("pre"),
      link: anchor && editor.contains(anchor) ? anchor.getAttribute("href") : null,
      block: listItem ?? block?.nodeName.toLowerCase() ?? "p",
    };
    setFormats((current: any) => (Object.keys(next) as (keyof Formats)[]).every((key: keyof Formats) => current[key] === next[key]) ? current : next);

    const open = slashRef.current;
    if (open) {
      const valid = range.collapsed && range.startContainer === open.node && range.startOffset > open.offset && open.node.data[open.offset] === "/";
      const query = valid ? open.node.data.slice(open.offset + 1, range.startOffset) : "";
      if (!valid || query.length > 24 || /^\s/.test(query) || /\s\s/.test(query)) setSlash(null);
      else if (query !== open.query) setSlash({ ...open, query });
    }

    const inCode = !!start?.closest("pre");
    if (range.collapsed || dragging.current || inCode || slashRef.current || readOnly) {
      if (faceRef.current !== "link") setBar(null);
      return;
    }
    const rects = range.getClientRects();
    const rect = rects.length ? rects[0]! : range.getBoundingClientRect();
    const whole = range.getBoundingClientRect();
    const box = root.getBoundingClientRect();
    const below = rect.top - clipBand(root).top < 60;
    setBar({ x: whole.left + whole.width / 2 - box.left, y: below ? whole.bottom - box.top + 8 : rect.top - box.top - 8, below });
  }, [readOnly]);

  const run = useCallback((change: () => void) => {
    const editor = editorRef.current;
    if (!editor) return;
    busy.current = true;
    try { change(); tidy(editor); } finally { busy.current = false; }
    record("command");
    emit();
    sync();
  }, [emit, record, sync]);

  /* Content in and out. */
  const load = useCallback((html: string) => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.innerHTML = sanitizeHtml(html) || "<p><br></p>";
    editor.querySelectorAll("p, h1, h2, h3, li, blockquote, pre").forEach((block: any) => ensureFilled(block as HTMLElement));
    hinted.current = null;
  }, []);

  const initial = useRef({ value, defaultValue, defaultMarkdown, autoFocus });
  useLayoutEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const start = initial.current;
    load(start.value ?? start.defaultValue ?? (start.defaultMarkdown !== undefined ? markdownToHtml(start.defaultMarkdown) : "<p><br></p>"));
    history.current = { stack: [{ html: editor.innerHTML, selection: null, kind: "command", at: 0 }], index: 0 };
    emit();
    reportHistory();
    if (start.autoFocus) { editor.focus(); writeOffsets(editor, null); }
  }, [emit, load, reportHistory]);

  useEffect(() => {
    if (value === undefined || value === lastEmitted.current) return;
    load(value);
    record("command");
    emit();
  }, [emit, load, record, value]);

  /* Markdown shortcuts, applied right after the character that completes them. */
  const shortcut = useCallback((data: string | null) => {
    const editor = editorRef.current;
    const selection = window.getSelection();
    if (!editor || !data || !selection?.rangeCount) return false;
    const range = selection.getRangeAt(0);
    if (!range.collapsed) return false;
    const block = blockAt(editor, range.startContainer);
    if (!block || block.nodeName === "PRE") return false;
    const before = textBefore(block, range);
    const plainBlock = block.nodeName === "P" || block.nodeName === "DIV";

    if (data === " " && plainBlock && block.parentElement === editor) {
      const rule: [RegExp, Exclude<BlockType, "hr">][] = [[/^# $/, "h1"], [/^## $/, "h2"], [/^### $/, "h3"], [/^[-*+] $/, "ul"], [/^\d+[.)] $/, "ol"], [/^> $/, "blockquote"]];
      const match = rule.find(([pattern]: any) => pattern.test(before));
      if (match) {
        const prefix = document.createRange();
        prefix.setStart(block, 0);
        prefix.setEnd(range.startContainer, range.startOffset);
        prefix.deleteContents();
        const next = convertBlock(block, match[1]);
        placeAtStart(next);
        return true;
      }
    }
    if (data === "-" && plainBlock && block.parentElement === editor && before === "---" && visibleText(block) === "---") {
      const rule = document.createElement("hr");
      replaceNode(block, rule);
      placeAtStart(paragraphAfter(rule));
      return true;
    }
    if (data === "`" && plainBlock && block.parentElement === editor && before === "```" && visibleText(block) === "```") {
      block.textContent = "";
      const next = convertBlock(block, "pre");
      placeAtStart(next);
      return true;
    }
    const node = range.startContainer;
    if (!isText(node) || node.parentElement?.closest("code")) return false;
    const text = node.data.slice(0, range.startOffset);
    const inline: [RegExp, string][] = [
      [/(\*\*|__)([^*_\s](?:[^*_]*[^*_\s])?)\1$/, "strong"],
      [/~~([^~\s](?:[^~]*[^~\s])?)~~$/, "s"],
      [/`([^`]+)`$/, "code"],
      [/(?:^|[^*\w])(\*([^*\s](?:[^*]*[^*\s])?)\*)$/, "em"],
      [/(?:^|[^_\w])(_([^_\s](?:[^_]*[^_\s])?)_)$/, "em"],
    ];
    for (const [pattern, tag] of inline) {
      const match = pattern.exec(text);
      if (!match) continue;
      const whole = tag === "em" ? match[1]! : match[0];
      const inner = tag === "em" ? match[2]! : tag === "code" ? match[1]! : tag === "s" ? match[1]! : match[2]!;
      const from = range.startOffset - whole.length;
      node.splitText(range.startOffset);
      const middle = node.splitText(from);
      const element = document.createElement(tag);
      element.textContent = inner;
      replaceNode(middle, element);
      // A zero width space after the mark keeps the next keystroke outside it; output strips it.
      const exit = document.createTextNode("\u200b");
      insertAfter(element, exit);
      placeCaret(exit, 1);
      return true;
    }
    return false;
  }, []);
  return { load, record, redo, run, shortcut, sync, undo };
}
