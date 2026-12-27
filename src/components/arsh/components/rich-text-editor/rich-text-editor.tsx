"use client";

import { forwardRef } from "react";
import type { CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Bold, Check, Code, Heading1, Heading2, Italic, Link, Quote, Strikethrough, Unlink } from "lucide-react";
import styles from "./rich-text-editor.classes";
import { cn } from "./cn";
import { RichTextEditorView } from "./rich-text-editor-view";
import { duration, enter, icon, spring, standard } from "./rich-text-editor-helpers-3";
import { Face, ToolButton } from "./rich-text-editor-helpers-4";
import type { RichTextEditorHandle, RichTextValue } from "./rich-text-editor-helpers-3";
import { useRichTextEditor4 } from "./rich-text-editor-hook-4";

export { htmlToMarkdown, markdownToHtml, normalizeUrl } from "./rich-text-editor-helpers";
export type { BlockType } from "./rich-text-editor-helpers";
export { sanitizeHtml } from "./rich-text-editor-helpers-2";
export type { RichTextEditorHandle, RichTextValue } from "./rich-text-editor-helpers-3";

export interface RichTextEditorProps {
  /** Controlled HTML. The editor only rewrites its content when this differs from what it last emitted. */
  value?: string;
  defaultValue?: string;
  /** Initial content as Markdown, used when no HTML value is given. */
  defaultMarkdown?: string;
  onChange?: (value: RichTextValue) => void;
  /** Reports whether undo and redo are available, for your own toolbar. */
  onHistoryChange?: (state: { canUndo: boolean; canRedo: boolean }) => void;
  placeholder?: string;
  /** The hint on an empty line while typing. */
  blockHint?: string;
  readOnly?: boolean;
  autoFocus?: boolean;
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}

/**
 * A light rich text editor on contentEditable. Markdown shortcuts as you type, a floating selection toolbar that morphs into a link field,
 * a slash menu for blocks, its own undo history, and HTML plus Markdown output. No dependencies beyond Motion and icons.
 */
export const RichTextEditor = forwardRef<RichTextEditorHandle, RichTextEditorProps>(function RichTextEditor({
  value, defaultValue, defaultMarkdown, onChange, onHistoryChange, placeholder = "Start writing", blockHint = "Type / for blocks",
  readOnly = false, autoFocus = false, "aria-label": ariaLabel = "Editor", className, style,
}, ref) {
  const { announce, applyBlock, applyLink, bar, chooseSlash, closeLink, cssVars, direction, dragging, editorRef, emit, empty, face, formats, hh, hy, linkDraft, linkInputRef, listRef, onFaceSize, onInput, onKeyDown, onPaste, onToolbarKey, openLink, optionId, panelBody, panelHeight, record, reduced, rootRef, run, setLinkDraft, setSlashActive, slash, slashIndex, slashKeyboard, slashMax, slashOpen, slashPanel, slashResults, th, toggleMark, toolbarOpen, toolbarVisibility, tw, tx, ty, uid } = useRichTextEditor4({ autoFocus, blockHint, defaultMarkdown, defaultValue, onChange, onHistoryChange, placeholder, readOnly, ref, value });

  return <RichTextEditorView {...{ AnimatePresence, ArrowLeft, Bold, Check, Code, Face, Heading1, Heading2, Italic, Link, Quote, Strikethrough, ToolButton, Unlink, announce, applyBlock, applyLink, ariaLabel, bar, chooseSlash, className, closeLink, cn, cssVars, direction, dragging, duration, editorRef, emit, empty, enter, face, formats, hh, hy, icon, linkDraft, linkInputRef, listRef, motion, onFaceSize, onInput, onKeyDown, onPaste, onToolbarKey, openLink, optionId, panelBody, panelHeight, readOnly, record, reduced, rootRef, run, setLinkDraft, setSlashActive, slash, slashIndex, slashKeyboard, slashMax, slashOpen, slashPanel, slashResults, spring, standard, style, styles, th, toggleMark, toolbarOpen, toolbarVisibility, tw, tx, ty, uid }} />;
});

export default RichTextEditor;

