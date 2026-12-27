"use client";

import { useEffect, useImperativeHandle, useRef } from "react";
import type { ClipboardEvent as ReactClipboardEvent, FormEvent, KeyboardEvent as ReactKeyboardEvent } from "react";
import { useMotionValue, useTransform } from "motion/react";
import { htmlToMarkdown, insertAfter, markdownToHtml, parseHtml } from "./rich-text-editor-helpers";
import { blockAt, ensureFilled, isElement, placeCaret, readOffsets, sanitizeHtml, visibleText, writeOffsets } from "./rich-text-editor-helpers-2";
import { cleanClone, indent, outdent, plainOutput, tidy } from "./rich-text-editor-helpers-3";

export function useRichTextEditor3(params: Record<string, any>) {
  const { backspaceAtStart, bar, busy, chooseSlash, dragging, editorRef, emit, enterKey, face, faceRef, lastInput, load, openLink, openSlashIfTyped, readOnly, record, redo, ref, rootRef, run, savedRange, setAnnounce, setBar, setFace, setSlash, setSlashActive, shortcut, slashIndex, slashKeyboard, slashOpen, slashRef, slashResults, sync, toggleMark, uid, undo } = params;
useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const onBeforeInput = (event: InputEvent) => {
      if (readOnly) return;
      switch (event.inputType) {
        case "historyUndo": event.preventDefault(); undo(); return;
        case "historyRedo": event.preventDefault(); redo(); return;
        case "insertParagraph":
        case "insertLineBreak":
          event.preventDefault();
          if (slashRef.current) return;
          run(() => enterKey(event.inputType === "insertLineBreak"));
          return;
        case "deleteContentBackward": {
          const selection = window.getSelection();
          if (!selection?.rangeCount || !selection.getRangeAt(0).collapsed) return;
          busy.current = true;
          let handled = false;
          try { handled = backspaceAtStart(); } finally { busy.current = false; }
          if (handled) { event.preventDefault(); tidy(editor); record("command"); emit(); sync(); }
          return;
        }
        case "insertText": {
          // Typing into an emptied editor lands in a paragraph, never loose at the root.
          const selection = window.getSelection();
          if (!selection?.rangeCount || blockAt(editor, selection.anchorNode) || editor.querySelector("p, h1, h2, h3, li, pre, blockquote")) return;
          event.preventDefault();
          const paragraph = document.createElement("p");
          const text = document.createTextNode(event.data ?? "");
          paragraph.appendChild(text);
          editor.replaceChildren(paragraph);
          placeCaret(text, text.length);
          record("type");
          emit();
          sync();
          return;
        }
        case "insertFromDrop": event.preventDefault(); return;
        case "formatUnderline": event.preventDefault(); return;
      }
    };
    editor.addEventListener("beforeinput", onBeforeInput);
    return () => editor.removeEventListener("beforeinput", onBeforeInput);
  }, [backspaceAtStart, emit, enterKey, readOnly, record, redo, run, sync, undo]);

  const onInput = (event: FormEvent<HTMLDivElement>) => {
    if (busy.current) return;
    const editor = editorRef.current!;
    const native = event.nativeEvent as InputEvent;
    if (native.isComposing) return;
    busy.current = true;
    let converted = false;
    try {
      tidy(editor);
      if (native.inputType === "insertText") converted = shortcut(native.data);
    } finally { busy.current = false; }
    if (converted) {
      tidy(editor);
      record("command");
      setAnnounce("Formatted");
    } else record("type", native.data === " " || native.inputType !== lastInput.current);
    lastInput.current = native.inputType;
    emit();
    if (!converted && native.inputType === "insertText") openSlashIfTyped(native.data);
    sync();
  };

  const focusToolbar = () => rootRef.current?.querySelector(`[data-toolbar="${uid}"] button`)?.focus();

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (readOnly) return;
    const mod = event.metaKey || event.ctrlKey;
    const key = event.key.toLowerCase();
    if (slashOpen) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        slashKeyboard.current = true;
        setSlashActive((slashIndex + (event.key === "ArrowDown" ? 1 : -1) + slashResults.length) % slashResults.length);
        return;
      }
      if (event.key === "Enter" || event.key === "Tab") { event.preventDefault(); chooseSlash(slashResults[slashIndex]); return; }
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); setSlash(null); return; }
    }
    if (mod && key === "z") { event.preventDefault(); if (event.shiftKey) redo(); else undo(); return; }
    if (mod && key === "y") { event.preventDefault(); redo(); return; }
    if (mod && !event.shiftKey && key === "b") { event.preventDefault(); toggleMark("bold"); return; }
    if (mod && !event.shiftKey && key === "i") { event.preventDefault(); toggleMark("italic"); return; }
    if (mod && event.shiftKey && key === "x") { event.preventDefault(); toggleMark("strike"); return; }
    if (mod && key === "e") { event.preventDefault(); toggleMark("code"); return; }
    if (mod && key === "k") { event.preventDefault(); openLink(); return; }
    if (mod && key === "u") { event.preventDefault(); return; }
    if (event.altKey && event.key === "F10" && bar) { event.preventDefault(); focusToolbar(); return; }
    if (event.key === "Tab") {
      const editor = editorRef.current!;
      const selection = window.getSelection();
      const block = selection?.rangeCount ? blockAt(editor, selection.anchorNode) : null;
      if (block?.nodeName === "LI") {
        event.preventDefault();
        run(() => {
          const offsets = readOffsets(editor);
          if (event.shiftKey) outdent(block); else indent(block);
          writeOffsets(editor, offsets);
        });
      } else if (block?.nodeName === "PRE" && !event.shiftKey) {
        event.preventDefault();
        run(() => {
          const range = selection!.getRangeAt(0);
          range.deleteContents();
          const spaces = document.createTextNode("  ");
          range.insertNode(spaces);
          placeCaret(spaces, 2);
          block.normalize();
        });
      }
    }
  };

  const onPaste = (event: ReactClipboardEvent<HTMLDivElement>) => {
    if (readOnly) return;
    event.preventDefault();
    const editor = editorRef.current!;
    const html = event.clipboardData.getData("text/html");
    const text = event.clipboardData.getData("text/plain");
    run(() => {
      const selection = window.getSelection();
      if (!selection?.rangeCount) return;
      const range = selection.getRangeAt(0);
      range.deleteContents();
      const block = blockAt(editor, range.startContainer);
      const markdownish = /(^|\n)\s*(#{1,3}\s|[-*+]\s|\d+[.)]\s|>|```)|\*\*|`[^`]+`|\[[^\]]+\]\(/.test(text);
      const source = html ? sanitizeHtml(html) : markdownish || text.includes("\n\n") ? markdownToHtml(text) : "";
      const fragment = source ? parseHtml(source) : null;
      const single = fragment && fragment.children.length === 1 && fragment.firstElementChild!.nodeName === "P";
      // Plain text, code blocks, and list items take the text as it is; everything else keeps its structure.
      if (!fragment || !block || block.nodeName === "PRE" || (block.nodeName === "LI" && !single)) {
        const plain = block?.nodeName === "PRE" ? text : text.replace(/\s*\n\s*/g, " ");
        const node = document.createTextNode(plain);
        range.insertNode(node);
        placeCaret(node, node.length);
        return;
      }
      if (single) {
        const nodes = Array.from(fragment.firstElementChild!.childNodes);
        const last = nodes[nodes.length - 1];
        const holder = document.createDocumentFragment();
        nodes.forEach((node: any) => holder.appendChild(node));
        range.insertNode(holder);
        if (last) { const after = document.createRange(); after.setStartAfter(last); after.collapse(true); selection.removeAllRanges(); selection.addRange(after); }
        return;
      }
      const tail = document.createRange();
      tail.setStart(range.startContainer, range.startOffset);
      tail.setEnd(block, block.childNodes.length);
      const rest = document.createElement(block.nodeName === "LI" ? "p" : block.nodeName.toLowerCase());
      rest.appendChild(tail.extractContents());
      const top = block.nodeName === "LI" ? block.closest("ul, ol")! : block;
      const blocks = Array.from(fragment.childNodes);
      let anchor: Element = top;
      blocks.forEach((node: any) => { insertAfter(anchor, node); if (isElement(node)) anchor = node; });
      if (visibleText(rest) || rest.querySelector("br")) { insertAfter(anchor, rest); ensureFilled(rest); }
      if (!visibleText(block) && block.nodeName === "P") block.remove();
      const end = document.createRange();
      end.selectNodeContents(anchor);
      end.collapse(false);
      selection.removeAllRanges();
      selection.addRange(end);
    });
  };

  /* Selection events. */
  useEffect(() => {
    let frame = 0;
    const onChange = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(sync); };
    const onUp = () => { if (!dragging.current) return; dragging.current = false; onChange(); };
    document.addEventListener("selectionchange", onChange);
    document.addEventListener("pointerup", onUp);
    return () => { cancelAnimationFrame(frame); document.removeEventListener("selectionchange", onChange); document.removeEventListener("pointerup", onUp); };
  }, [sync]);

  useEffect(() => {
    if (face !== "link") return;
    const down = (event: PointerEvent) => { if (!rootRef.current?.querySelector(`[data-toolbar="${uid}"]`)?.contains(event.target as Node)) { savedRange.current = null; setFace("format"); faceRef.current = "format"; setBar(null); } };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [face, uid]);

  useImperativeHandle(ref, () => ({
    focus: () => editorRef.current?.focus(),
    getHTML: () => editorRef.current ? cleanClone(editorRef.current).innerHTML : "",
    getMarkdown: () => editorRef.current ? htmlToMarkdown(cleanClone(editorRef.current)) : "",
    getText: () => editorRef.current ? plainOutput(cleanClone(editorRef.current)) : "",
    setHTML: (html: any) => { load(html); record("command"); emit(); },
    setMarkdown: (markdown: any) => { load(markdownToHtml(markdown)); record("command"); emit(); },
    clear: () => { load("<p><br></p>"); record("command"); emit(); },
    undo,
    redo,
    get element() { return editorRef.current; },
  }), [emit, load, record, redo, undo]);

  /* Toolbar geometry: one surface whose size springs between faces and whose position glides with the selection. */
  const tx = useMotionValue(0), ty = useMotionValue(0), tw = useMotionValue(0), th = useMotionValue(0);
  const shown = useRef(false);
  /* Until a face has reported its size the surface has nothing to show, so it stays hidden rather than flashing a 1px dot. */
  const toolbarVisibility = useTransform(tw, (width: any) => width > 0 ? "visible" : "hidden");
  return { onInput, onKeyDown, onPaste, shown, th, toolbarVisibility, tw, tx, ty };
}

