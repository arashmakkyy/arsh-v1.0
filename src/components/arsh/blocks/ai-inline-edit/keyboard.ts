import { diffWords, hunksOf } from "./diff";
import { growToWords, readSelection, selectRange, sentenceAround, setCaret } from "./selection";
import type { Phase } from "./use-inline-edit";
import type { EditorDocument, QuickAction } from "./types";
import type { SelectionInfo } from "./selection";

export interface KeyboardDeps {
  rootRef: React.RefObject<HTMLDivElement | null>;
  phase: Phase;
  phaseRef: React.RefObject<Phase>;
  doc: EditorDocument;
  docRef: React.RefObject<EditorDocument>;
  ghost: { para: number; text: string } | null;
  setGhost: (ghost: { para: number; text: string } | null) => void;
  setPhase: React.Dispatch<React.SetStateAction<Phase>>;
  openPrompt: (sel: SelectionInfo) => void;
  finishReview: (sel: SelectionInfo, replacement: string, decisions: Map<number, "accepted" | "rejected">) => void;
  undo: () => void;
  redo: () => void;
  abortRef: React.RefObject<AbortController | null>;
  dismissedGhost: React.RefObject<string>;
  commit: (doc: EditorDocument) => void;
  actions: QuickAction[];
}

export function makeKeyboard(deps: KeyboardDeps) {
  const { rootRef, phase, phaseRef, doc, docRef, ghost, setGhost, setPhase, openPrompt, finishReview, undo, redo, abortRef, dismissedGhost, commit } = deps;
const acceptGhost = () => {
  if (!ghost) return;
  const paraText = doc.paragraphs[ghost.para] ?? "";
  const next = paraText + ghost.text;
  commit({
    ...doc,
    paragraphs: doc.paragraphs.map((p, i) => (i === ghost.para ? next : p)),
  });
  setGhost(null);
  requestAnimationFrame(() => {
    if (rootRef.current) setCaret(rootRef.current, ghost.para, next.length);
  });
};

const onRootKeyDown = (event: React.KeyboardEvent) => {
  const root = rootRef.current;
  if (!root) return;
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    const current = phaseRef.current;
    if (current.kind === "prompt") {
      setPhase({ kind: "idle" });
      selectRange(root, current.sel.para, current.sel.start, current.sel.end);
      return;
    }
    if (current.kind === "bubble") {
      openPrompt(current.sel);
      return;
    }
    const sel = readSelection(root);
    if (!sel) return;
    const paraText = docRef.current.paragraphs[sel.para] ?? "";
    const [start, end] =
      sel.end > sel.start
        ? growToWords(paraText, sel.start, sel.end)
        : sentenceAround(paraText, sel.start);
    if (end <= start) return;
    selectRange(root, sel.para, start, end);
    openPrompt({ ...sel, start, end, text: paraText.slice(start, end) });
    return;
  }
  if ((event.metaKey || event.ctrlKey) && event.key === "Enter" && phase.kind === "review") {
    event.preventDefault();
    const tokens = diffWords(phase.sel.text, phase.replacement);
    const hunks = hunksOf(tokens);
    const decisions = new Map(phase.decisions);
    hunks.forEach((hunk) => {
      if (!decisions.has(hunk.id)) decisions.set(hunk.id, "accepted");
    });
    finishReview(phase.sel, phase.replacement, decisions);
    return;
  }
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
    const target = event.target as HTMLElement;
    if (target.isContentEditable || target.tagName === "INPUT") return;
    event.preventDefault();
    if (event.shiftKey) redo();
    else undo();
    return;
  }
  if (event.key === "Escape") {
    if (phase.kind === "streaming") abortRef.current?.abort();
    else if (phase.kind === "review") setPhase({ kind: "idle" });
    else if (phase.kind === "bubble") setPhase({ kind: "idle" });
    else if (ghost) {
      dismissedGhost.current = `${ghost.para}:${docRef.current.paragraphs[ghost.para] ?? ""}`;
      setGhost(null);
    }
  }
};


const onParaKeyDown = (event: React.KeyboardEvent, index: number) => {
  const root = rootRef.current;
  if (!root) return;
  if (event.key === "Tab" && ghost && ghost.para === index) {
    event.preventDefault();
    acceptGhost();
    return;
  }
  const sel = readSelection(root);
  if (!sel || sel.para !== index) return;
  if (event.key === "Enter" && !event.metaKey && !event.ctrlKey) {
    event.preventDefault();
    const text = docRef.current.paragraphs[index] ?? "";
    const paragraphs = [...docRef.current.paragraphs];
    paragraphs.splice(index, 1, text.slice(0, sel.start), text.slice(sel.end));
    commit({ ...docRef.current, paragraphs });
    requestAnimationFrame(() => setCaret(root, index + 1, 0));
  } else if (event.key === "Backspace" && sel.start === 0 && sel.end === 0 && index > 0) {
    event.preventDefault();
    const paragraphs = [...docRef.current.paragraphs];
    const joinAt = (paragraphs[index - 1] ?? "").length;
    paragraphs.splice(index - 1, 2, (paragraphs[index - 1] ?? "") + (paragraphs[index] ?? ""));
    commit({ ...docRef.current, paragraphs });
    requestAnimationFrame(() => setCaret(root, index - 1, joinAt));
  }
};

  return { onRootKeyDown, onParaKeyDown };
}
