import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { applyDecisions, diffWords, hunksOf, type Hunk } from "./diff";
import { runEdit as runEditImpl } from "./edit-runner";
import { makeKeyboard } from "./keyboard";
import { DEFAULT_LABELS } from "./labels";
import { sampleActions, sampleDocument, scriptedCompletion, scriptedEdit } from "./sample-data";
import { growToWords, readSelection, type SelectionInfo } from "./selection";
import type { AiInlineEditProps, EditorDocument, QuickAction } from "./types";

export type Phase =
  | { kind: "idle" }
  | { kind: "bubble"; sel: SelectionInfo }
  | { kind: "prompt"; sel: SelectionInfo }
  | { kind: "streaming"; sel: SelectionInfo; label: string; revealed: string }
  | { kind: "review"; sel: SelectionInfo; replacement: string; decisions: Map<number, "accepted" | "rejected"> }
  | { kind: "applied"; applied: number; total: number }
  | { kind: "nochanges" }
  | { kind: "error"; sel: SelectionInfo; instruction: string; action?: QuickAction };

export function useInlineEdit(props: AiInlineEditProps) {
  const {
    defaultDocument = sampleDocument,
    onRequestEdit = scriptedEdit,
    onSuggest = scriptedCompletion,
    actions = sampleActions,
    onChange,
    author = { name: "Chloe Nguyen" },
    labels: labelOverrides,
  } = props;
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const rootRef = useRef<HTMLDivElement>(null);
  const [doc, setDoc] = useState<EditorDocument>(defaultDocument);
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [ghost, setGhost] = useState<{ para: number; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [undoStack, setUndoStack] = useState<string[][]>([]);
  const [redoStack, setRedoStack] = useState<string[][]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const suggestAbort = useRef<AbortController | null>(null);
  const ghostTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dismissedGhost = useRef("");
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const docRef = useRef(doc);
  docRef.current = doc;

  const words = useMemo(
    () => doc.paragraphs.join(" ").split(/\s+/).filter(Boolean).length,
    [doc.paragraphs],
  );

  const commit = useCallback(
    (next: EditorDocument, announce = true) => {
      setDoc(next);
      if (!announce) return;
      setSaving(true);
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        setSaving(false);
        onChange?.(next);
      }, 650);
    },
    [onChange],
  );

  const anchorBelowPara = useCallback((para: number) => {
    const root = rootRef.current;
    const el = root?.querySelector<HTMLElement>(`[data-para="${para}"]`);
    if (!root || !el) return;
    const rootRect = root.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    setPos({
      x: Math.max(8, Math.min(rect.x - rootRect.x, rootRect.width - 350)),
      y: rect.bottom - rootRect.y + 8,
    });
  }, []);

  const openPrompt = useCallback((sel: SelectionInfo) => {
    setGhost(null);
    setPos({
      x: Math.max(8, Math.min(sel.rect.x, (rootRef.current?.clientWidth ?? 800) - 338)),
      y: sel.rect.y + sel.rect.height + 7,
    });
    setPhase({ kind: "prompt", sel });
  }, []);

  const finishReview = useCallback(
    (sel: SelectionInfo, replacement: string, decisions: Map<number, "accepted" | "rejected">) => {
      const tokens = diffWords(sel.text, replacement);
      const hunks = hunksOf(tokens);
      const applied = [...decisions.values()].filter((d) => d === "accepted").length;
      const paraText = docRef.current.paragraphs[sel.para] ?? "";
      const nextPara =
        paraText.slice(0, sel.start) + applyDecisions(tokens, hunks, decisions) + paraText.slice(sel.end);
      setUndoStack((stack) => [...stack, docRef.current.paragraphs]);
      setRedoStack([]);
      commit({
        ...docRef.current,
        paragraphs: docRef.current.paragraphs.map((p, i) => (i === sel.para ? nextPara : p)),
      });
      setPhase({ kind: "applied", applied, total: hunks.length });
      setTimeout(() => {
        setPhase((current) => (current.kind === "applied" ? { kind: "idle" } : current));
      }, 4500);
    },
    [commit],
  );

  const runEdit = useCallback(
    (sel: SelectionInfo, instruction: string, action?: QuickAction) =>
      runEditImpl({ onRequestEdit, anchorBelowPara, setPhase, abortRef, docRef }, sel, instruction, action),
    [anchorBelowPara, onRequestEdit],
  );

  useEffect(() => {
    const onSelectionChange = () => {
      const root = rootRef.current;
      if (!root) return;
      const current = phaseRef.current;
      if (current.kind !== "idle" && current.kind !== "bubble") return;
      const sel = readSelection(root);
      if (!sel) return;
      const paraText = docRef.current.paragraphs[sel.para] ?? "";
      if (sel.end > sel.start) {
        setGhost(null);
        const [start, end] = growToWords(paraText, sel.start, sel.end);
        const grown = { ...sel, start, end, text: paraText.slice(start, end) };
        setPos({
          x: Math.max(8, Math.min(sel.rect.x, root.clientWidth - 210)),
          y: Math.max(64, sel.rect.y - 39),
        });
        setPhase({ kind: "bubble", sel: grown });
        return;
      }
      if (current.kind === "bubble") setPhase({ kind: "idle" });
      if (ghostTimer.current) clearTimeout(ghostTimer.current);
      suggestAbort.current?.abort();
      if (sel.start === paraText.length && paraText.trim().length > 0) {
        const key = `${sel.para}:${paraText}`;
        if (dismissedGhost.current === key) return;
        ghostTimer.current = setTimeout(async () => {
          const controller = new AbortController();
          suggestAbort.current = controller;
          try {
            const suggestion = await onSuggest(
              { text: paraText, paragraphIndex: sel.para, title: docRef.current.title },
              controller.signal,
            );
            if (suggestion && !controller.signal.aborted) {
              setGhost({ para: sel.para, text: suggestion });
            }
          } catch {
            /* suggestions are best-effort */
          }
        }, 850);
      } else {
        setGhost(null);
      }
    };
    document.addEventListener("selectionchange", onSelectionChange);
    return () => document.removeEventListener("selectionchange", onSelectionChange);
  }, [onSuggest]);

  const undo = useCallback(() => {
    setUndoStack((stack) => {
      const previous = stack[stack.length - 1];
      if (!previous) return stack;
      setRedoStack((redo) => [...redo, docRef.current.paragraphs]);
      commit({ ...docRef.current, paragraphs: previous });
      setPhase({ kind: "idle" });
      return stack.slice(0, -1);
    });
  }, [commit]);

  const redo = useCallback(() => {
    setRedoStack((stack) => {
      const next = stack[stack.length - 1];
      if (!next) return stack;
      setUndoStack((undoStackPrev) => [...undoStackPrev, docRef.current.paragraphs]);
      commit({ ...docRef.current, paragraphs: next });
      setPhase({ kind: "idle" });
      return stack.slice(0, -1);
    });
  }, [commit]);

  const decide = (hunk: Hunk, decision: "accepted" | "rejected") => {
    if (phase.kind !== "review") return;
    const decisions = new Map(phase.decisions);
    decisions.set(hunk.id, decision);
    const hunks = hunksOf(diffWords(phase.sel.text, phase.replacement));
    if (decisions.size >= hunks.length) finishReview(phase.sel, phase.replacement, decisions);
    else setPhase({ ...phase, decisions });
  };

  const editPara = (index: number, text: string) => {
    if (docRef.current.paragraphs[index] === text) return;
    commit({
      ...docRef.current,
      paragraphs: docRef.current.paragraphs.map((p, i) => (i === index ? text : p)),
    });
  };

  const { onRootKeyDown, onParaKeyDown } = makeKeyboard({
    rootRef, phase, phaseRef, doc, docRef, ghost, setGhost, setPhase, openPrompt,
    finishReview, undo, redo, abortRef, dismissedGhost, commit, actions,
  });
  return {
    labels, author, actions, rootRef, doc, phase, setPhase, pos, ghost, saving,
    words, canUndo: undoStack.length > 0, canRedo: redoStack.length > 0,
    openPrompt, runEdit, undo, redo, onRootKeyDown, decide, editPara, onParaKeyDown,
    finishReview, abortRef, commit, setGhost,
  };
}
