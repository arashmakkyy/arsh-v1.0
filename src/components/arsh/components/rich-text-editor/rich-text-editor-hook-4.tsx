"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent } from "react";
import { animate, useMotionValue, useReducedMotion } from "motion/react";
import { ZWSP, insertAfter } from "./rich-text-editor-helpers";
import { atBlockStart, blockAt, ensureFilled, isText, placeAtStart, placeCaret, textBefore, visibleText } from "./rich-text-editor-helpers-2";
import { GLIDE, GROW, MORPH, convertBlock, outdent } from "./rich-text-editor-helpers-3";
import type { Formats, Slash, Snapshot } from "./rich-text-editor-helpers-3";
import { useRichTextEditor2 } from "./rich-text-editor-hook-2";
import { useRichTextEditor3 } from "./rich-text-editor-hook-3";

export function useRichTextEditor4(params: Record<string, any>) {
  const { autoFocus, blockHint, defaultMarkdown, defaultValue, onChange, onHistoryChange, placeholder, readOnly, ref, value } = params;
const reduced = !!useReducedMotion();
  const uid = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const dragging = useRef(false);
  const lastInput = useRef("");
  /** Slash menu: keyboard moves land the highlight instantly; only pointer moves glide. */
  const slashKeyboard = useRef(false);
  const lastEmitted = useRef<string | null>(null);
  const history = useRef<{ stack: Snapshot[]; index: number }>({ stack: [], index: -1 });
  const callbacks = useRef({ onChange, onHistoryChange });
  useEffect(() => { callbacks.current = { onChange, onHistoryChange }; }, [onChange, onHistoryChange]);

  const [empty, setEmpty] = useState(true);
  const [formats, setFormats] = useState<Formats>({ bold: false, italic: false, strike: false, code: false, link: null, block: "p" });
  const [bar, setBar] = useState<{ x: number; y: number; below: boolean } | null>(null);
  const [face, setFace] = useState<"format" | "link">("format");
  const [linkDraft, setLinkDraft] = useState("");
  const [slash, setSlash] = useState<Slash | null>(null);
  const [slashActive, setSlashActive] = useState(0);
  const [announce, setAnnounce] = useState("");
  const { applyBlock, applyLink, chooseSlash, closeLink, emit, faceRef, linkInputRef, load, openLink, openSlashIfTyped, record, redo, run, savedRange, shortcut, slashIndex, slashOpen, slashRef, slashResults, sync, toggleMark, undo } = useRichTextEditor2({ autoFocus, busy, callbacks, defaultMarkdown, defaultValue, dragging, editorRef, face, history, lastEmitted, linkDraft, readOnly, rootRef, setAnnounce, setBar, setEmpty, setFace, setFormats, setLinkDraft, setSlash, setSlashActive, slash, slashActive, value });

  /* Keyboard. Enter, Backspace at a block edge, and history go through beforeinput so mobile keyboards behave the same. */
  const enterKey = useCallback((soft: boolean) => {
    const editor = editorRef.current!;
    const selection = window.getSelection();
    if (!selection?.rangeCount) return;
    let range = selection.getRangeAt(0);
    if (!range.collapsed) { range.deleteContents(); range = selection.getRangeAt(0); }
    const block = blockAt(editor, range.startContainer);
    if (!block) return;

    if (block.nodeName === "PRE") {
      const full = block.textContent ?? "";
      const caret = textBefore(block, range).length;
      const head = full.slice(0, caret), tail = full.slice(caret);
      if (!tail.replace(/\n$/, "") && head.endsWith("\n") && !soft) {
        block.textContent = head.slice(0, -1) || "";
        ensureFilled(block);
        const paragraph = document.createElement("p");
        paragraph.appendChild(document.createElement("br"));
        insertAfter(block, paragraph);
        placeAtStart(paragraph);
        return;
      }
      block.textContent = head + "\n" + (tail || "\n");
      placeCaret(block.firstChild!, caret + 1);
      return;
    }

    if (soft) {
      const br = document.createElement("br");
      range.insertNode(br);
      if (!br.nextSibling || (isText(br.nextSibling) && !br.nextSibling.data && !br.nextSibling.nextSibling)) insertAfter(br, document.createElement("br"));
      const after = document.createRange();
      after.setStartAfter(br);
      after.collapse(true);
      selection.removeAllRanges();
      selection.addRange(after);
      return;
    }

    if (block.nodeName === "LI" && !visibleText(block) && !block.querySelector("ul, ol")) { placeAtStart(outdent(block)); return; }
    if (block.nodeName === "BLOCKQUOTE" && !visibleText(block)) { placeAtStart(convertBlock(block, "p")); return; }

    const tail = document.createRange();
    tail.setStart(range.startContainer, range.startOffset);
    tail.setEnd(block, block.childNodes.length);
    const atEnd = !tail.toString().replace(ZWSP, "") && !tail.cloneContents().querySelector("ul, ol");
    const heading = /^H[1-3]$/.test(block.nodeName);
    const fragment = tail.extractContents();
    const next = document.createElement(heading && atEnd ? "p" : block.nodeName.toLowerCase());
    if (!(heading && atEnd)) next.appendChild(fragment);
    // Formatting open at the caret carries into the new line only when there is text to carry.
    if (heading && atEnd) next.appendChild(document.createElement("br"));
    insertAfter(block, next);
    block.querySelectorAll(":scope > br:last-child").forEach((br: any) => { if (visibleText(block)) br.remove(); });
    ensureFilled(block);
    ensureFilled(next);
    if (!visibleText(next)) next.querySelectorAll("strong, em, s, code, a").forEach((element: any) => { if (!visibleText(element)) element.remove(); });
    ensureFilled(next);
    placeAtStart(next);
  }, []);

  const backspaceAtStart = useCallback(() => {
    const editor = editorRef.current!;
    const selection = window.getSelection();
    if (!selection?.rangeCount) return false;
    const range = selection.getRangeAt(0);
    const block = blockAt(editor, range.startContainer);
    if (!block || !atBlockStart(block, range)) return false;
    if (/^(H[1-3]|BLOCKQUOTE|PRE)$/.test(block.nodeName)) { placeAtStart(convertBlock(block, "p")); return true; }
    if (block.nodeName === "LI") { placeAtStart(outdent(block)); return true; }
    const previous = block.previousElementSibling;
    if (previous?.nodeName === "HR") { previous.remove(); return true; }
    if (!previous && !visibleText(block) && block.nextElementSibling) { const next = block.nextElementSibling as HTMLElement; block.remove(); placeAtStart(next); return true; }
    return false;
  }, []);

  const { onInput, onKeyDown, onPaste, shown, th, toolbarVisibility, tw, tx, ty } = useRichTextEditor3({ backspaceAtStart, bar, busy, chooseSlash, dragging, editorRef, emit, enterKey, face, faceRef, lastInput, load, openLink, openSlashIfTyped, readOnly, record, redo, ref, rootRef, run, savedRange, setAnnounce, setBar, setFace, setSlash, setSlashActive, shortcut, slashIndex, slashKeyboard, slashOpen, slashRef, slashResults, sync, toggleMark, uid, undo });
  const targetSize = useRef({ width: 0, height: 0 });
  const onFaceSize = useCallback((width: number, height: number) => {
    targetSize.current = { width, height };
    if (!shown.current || reduced || tw.get() === 0) { tw.jump(width); th.jump(height); return; }
    animate(tw, width, MORPH);
    animate(th, height, MORPH);
  }, [reduced, th, tw]);
  const toolbarOpen = !!bar && !readOnly;
  // A fresh toolbar is placed, not glided, and stays "fresh" until it has painted once, so a selection that settles in the same
  // frame cannot send it sliding in from its last spot or from the root's corner. Motion resets a remounted element's bound
  // values to what they held at render (Strict Mode does this on every open in development), so the placement is applied
  // again once mounting is done. Its size is left alone on close so the exit keeps its shape instead of collapsing.
  const placedFrame = useRef(0);
  const placement = useRef<{ x: number; y: number } | null>(null);
  const place = useCallback(() => {
    const at = placement.current;
    if (!at) return;
    const { width, height } = targetSize.current;
    if (tx.get() !== at.x) tx.jump(at.x);
    if (ty.get() !== at.y) ty.jump(at.y);
    if (width && tw.get() !== width) { tw.jump(width); th.jump(height); }
  }, [th, tw, tx, ty]);
  useLayoutEffect(() => {
    if (!bar) { shown.current = false; placement.current = null; cancelAnimationFrame(placedFrame.current); return; }
    const root = rootRef.current;
    const half = (targetSize.current.width || 280) / 2;
    const x = root ? Math.max(half + 4, Math.min(bar.x, root.offsetWidth - half - 4)) : bar.x;
    if (!shown.current || reduced) {
      placement.current = { x, y: bar.y };
      place();
      cancelAnimationFrame(placedFrame.current);
      placedFrame.current = requestAnimationFrame(() => { place(); shown.current = true; placement.current = null; });
      return;
    }
    animate(tx, x, GLIDE);
    animate(ty, bar.y, GLIDE);
  }, [bar, place, reduced, tx, ty]);
  useEffect(() => { if (bar) place(); }, [bar, place]);
  useEffect(() => () => cancelAnimationFrame(placedFrame.current), []);
  const direction = face === "link" ? 1 : -1;

  /* Slash menu geometry: the highlight glides between rows and the panel springs to its rows. */
  const listRef = useRef<HTMLUListElement>(null);
  const hy = useMotionValue(0), hh = useMotionValue(0), panelHeight = useMotionValue<number | "auto">("auto");
  const panelBody = useRef<HTMLDivElement>(null);
  const slashPanel = useRef<HTMLDivElement>(null);
  const slashMax = slash?.max ?? 320;
  const panelSized = useRef(false);
  const highlightPlaced = useRef(false);
  useLayoutEffect(() => {
    const row = listRef.current?.querySelector<HTMLElement>(`[data-index="${slashIndex}"]`);
    if (!row) return;
    if (reduced || !highlightPlaced.current || hh.get() === 0) { hy.jump(row.offsetTop); hh.jump(row.offsetHeight); highlightPlaced.current = true; return; }
    if (slashKeyboard.current) { hy.jump(row.offsetTop); hh.jump(row.offsetHeight); }
    else { animate(hy, row.offsetTop, GLIDE); animate(hh, row.offsetHeight, GLIDE); }
    // A short panel scrolls to keep the active row in view.
    const panel = slashPanel.current;
    if (panel) {
      const top = row.offsetTop + 6, bottom = top + row.offsetHeight;
      if (top - 6 < panel.scrollTop) panel.scrollTop = top - 6;
      else if (bottom + 6 > panel.scrollTop + panel.clientHeight) panel.scrollTop = bottom + 6 - panel.clientHeight;
    }
  }, [hh, hy, reduced, slashIndex, slashResults, slashOpen]);
  useLayoutEffect(() => {
    // The highlight keeps its row while the menu fades out; the next open places it fresh.
    if (!slashOpen) { panelSized.current = false; highlightPlaced.current = false; return; }
    const body = panelBody.current;
    if (!body) return;
    const fit = () => {
      const target = Math.min(body.offsetHeight, slashMax);
      if (!panelSized.current || reduced) { panelHeight.jump(target); panelSized.current = true; return; }
      animate(panelHeight, target, GROW);
    };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(fit);
    observer.observe(body);
    return () => observer.disconnect();
  }, [hh, panelHeight, reduced, slashMax, slashOpen]);

  const onToolbarKey = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (face !== "format") return;
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button"));
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      buttons[(at + (event.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      editorRef.current?.focus();
      sync();
    }
  };

  const optionId = (index: number) => `${uid}-slash-${index}`;
  const cssVars = { "--placeholder": JSON.stringify(placeholder), "--hint": JSON.stringify(blockHint) } as CSSProperties;
  return { announce, applyBlock, applyLink, bar, chooseSlash, closeLink, cssVars, direction, dragging, editorRef, emit, empty, face, formats, hh, hy, linkDraft, linkInputRef, listRef, onFaceSize, onInput, onKeyDown, onPaste, onToolbarKey, openLink, optionId, panelBody, panelHeight, record, reduced, rootRef, run, setLinkDraft, setSlashActive, slash, slashIndex, slashKeyboard, slashMax, slashOpen, slashPanel, slashResults, th, toggleMark, toolbarOpen, toolbarVisibility, tw, tx, ty, uid };
}

