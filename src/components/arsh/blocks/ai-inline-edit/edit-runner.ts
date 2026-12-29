import type { Phase } from "./use-inline-edit";
import type { SelectionInfo } from "./selection";
import type { AiInlineEditProps, EditorDocument, QuickAction } from "./types";

const GERUNDS: Record<string, string> = {
  shorten: "Shortening", clearer: "Clarifying", friendlier: "Rewriting",
  formal: "Rewriting", grammar: "Fixing grammar",
};

export interface RunDeps {
  onRequestEdit: NonNullable<AiInlineEditProps["onRequestEdit"]>;
  anchorBelowPara: (para: number) => void;
  setPhase: React.Dispatch<React.SetStateAction<Phase>>;
  abortRef: React.RefObject<AbortController | null>;
  docRef: React.RefObject<EditorDocument>;
}

export async function runEdit(deps: RunDeps, sel: SelectionInfo, instruction: string, action?: QuickAction) {
  const { onRequestEdit, anchorBelowPara, setPhase, abortRef, docRef } = deps;
const paraText = docRef.current.paragraphs[sel.para] ?? "";
const controller = new AbortController();
abortRef.current = controller;
anchorBelowPara(sel.para);
setPhase({
  kind: "streaming",
  sel,
  label: action ? (GERUNDS[action.id] ?? "Rewriting") : "Rewriting",
  revealed: "",
});
let buffer = "";
let revealed = "";
let done = false;
const revealTimer = setInterval(() => {
  if (revealed.length < buffer.length) {
    const rest = buffer.slice(revealed.length);
    const match = rest.match(/^\s*\S+\s?/);
    revealed += match ? match[0] : rest;
    setPhase((current) =>
      current.kind === "streaming" ? { ...current, revealed } : current,
    );
  }
}, 65);
try {
  const result = onRequestEdit(
    {
      text: sel.text,
      instruction,
      actionId: action?.id,
      before: paraText.slice(0, sel.start),
      after: paraText.slice(sel.end),
      paragraphIndex: sel.para,
    },
    controller.signal,
  );
  if (typeof (result as AsyncIterable<string>)[Symbol.asyncIterator] === "function") {
    for await (const chunk of result as AsyncIterable<string>) buffer += chunk;
  } else {
    buffer = await (result as Promise<string>);
  }
  done = true;
} catch {
  clearInterval(revealTimer);
  if (!controller.signal.aborted) {
    anchorBelowPara(sel.para);
    setPhase({ kind: "error", sel, instruction, action });
  }
  return;
}
const waitReveal = () =>
  new Promise<void>((resolve) => {
    const check = setInterval(() => {
      if (revealed.length >= buffer.length || controller.signal.aborted) {
        clearInterval(check);
        resolve();
      }
    }, 40);
  });
await waitReveal();
clearInterval(revealTimer);
if (controller.signal.aborted) {
  if (revealed.trim() && revealed.trim() !== sel.text.trim()) {
    anchorBelowPara(sel.para);
    setPhase({ kind: "review", sel, replacement: revealed.trim(), decisions: new Map() });
  } else setPhase({ kind: "idle" });
  return;
}
void done;
const replacement = buffer.trim();
anchorBelowPara(sel.para);
if (!replacement || replacement === sel.text.trim()) {
  setPhase({ kind: "nochanges" });
  setTimeout(() => {
    setPhase((current) => (current.kind === "nochanges" ? { kind: "idle" } : current));
  }, 4500);
} else {
  setPhase({ kind: "review", sel, replacement, decisions: new Map() });
}
}

  // Selection tracking: bubble on selection, ghost suggestion at paragraph end.
