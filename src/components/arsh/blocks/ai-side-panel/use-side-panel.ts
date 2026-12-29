import { useCallback, useEffect, useRef, useState } from "react";
import { blockLabel } from "./diff";
import { revealText } from "./stream";
import type { SidePanelLabels } from "./labels";
import type {
  AppliedChange,
  PanelPage,
  PanelResponder,
  PanelSelection,
  Turn,
} from "./types";
export interface LastApplied {
  turnId: number;
  change: AppliedChange;
  label: string;
}


interface Options {
  initialPage: PanelPage;
  respond: PanelResponder;
  labels: SidePanelLabels;
  model: string;
  onApply?: (change: AppliedChange, page: PanelPage) => void;
  onUndo?: (change: AppliedChange, page: PanelPage) => void;
}

const READ_MS = 340;

export function useSidePanel(opts: Options) {
  const [page, setPage] = useState<PanelPage>(opts.initialPage);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [selection, setSelection] = useState<PanelSelection | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [lastApplied, setLastApplied] = useState<LastApplied | null>(null);
  const [tintBlockId, setTintBlockId] = useState<string | null>(null);
  const [focusSignal, setFocusSignal] = useState<{
    target: "undo" | "composer" | "apply";
    turnId?: number;
    nonce: number;
  } | null>(null);

  const pageRef = useRef(page);
  pageRef.current = page;
  const optsRef = useRef(opts);
  optsRef.current = opts;
  const idRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const rafRef = useRef(0);
  const tintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const patchTurn = useCallback((id: number, patch: Partial<Turn>) => {
    setTurns((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }, []);

  const flashTint = useCallback((blockId: string) => {
    setTintBlockId(blockId);
    if (tintTimer.current) clearTimeout(tintTimer.current);
    tintTimer.current = setTimeout(() => setTintBlockId(null), 1100);
  }, []);

  useEffect(
    () => () => {
      abortRef.current?.abort();
      cancelAnimationFrame(rafRef.current);
      if (tintTimer.current) clearTimeout(tintTimer.current);
    },
    [],
  );

  const ask = useCallback(
    async (prompt: string) => {
      const trimmed = prompt.trim();
      if (!trimmed || abortRef.current) return;
      const { labels, model } = optsRef.current;
      const id = ++idRef.current;
      const sel = selection;
      setTurns((prev) => [
        ...prev,
        {
          id,
          prompt: trimmed,
          selectionLabel: sel?.label,
          status: "reading",
          chunks: [],
        },
      ]);
      setAnnouncement(labels.readingPage);
      const controller = new AbortController();
      abortRef.current = controller;
      const started = performance.now();
      try {
        const reply = await optsRef.current.respond({
          prompt: trimmed,
          page: pageRef.current,
          selection: sel ?? undefined,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        const wait = Math.max(0, READ_MS - (performance.now() - started));
        await new Promise((r) => setTimeout(r, wait));
        if (controller.signal.aborted) return;
        patchTurn(id, { status: "streaming" });

        await revealText(reply.text, controller.signal, id, (chunk) => {
          setTurns((prev) =>
            prev.map((t) =>
              t.id === id ? { ...t, chunks: [...t.chunks, chunk] } : t,
            ),
          );
        });
        if (controller.signal.aborted) return;
        patchTurn(id, {
          status: "done",
          change: reply.change,
          changeBefore: reply.change
            ? pageRef.current.blocks.find(
                (b) => b.id === reply.change!.blockId,
              )
            : undefined,
          changeState: reply.change ? "pending" : undefined,
        });
        if (reply.change) {
          const block = pageRef.current.blocks.find(
            (b) => b.id === reply.change!.blockId,
          );
          setAnnouncement(
            labels.answerReadyChange(blockLabel(block ?? reply.change.after)),
          );
        } else {
          setAnnouncement(labels.answerReady);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        const detail =
          err instanceof Error && err.message
            ? err.message
            : "Network error";
        patchTurn(id, { status: "error", errorDetail: detail });
        setAnnouncement(labels.errorStatus(model, detail));
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
      }
    },
    [patchTurn, selection],
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    cancelAnimationFrame(rafRef.current);
    setTurns((prev) =>
      prev.map((t) =>
        t.status === "reading" || t.status === "streaming"
          ? { ...t, status: "stopped" }
          : t,
      ),
    );
    setAnnouncement(optsRef.current.labels.stoppedStatus);
  }, []);

  const busy = turns.some((t) => t.status === "reading" || t.status === "streaming");

  const applyChange = useCallback(
    (turn: Turn) => {
      if (!turn.change) return;
      const before = pageRef.current.blocks.find(
        (b) => b.id === turn.change!.blockId,
      );
      if (!before) return;
      const change: AppliedChange = { ...turn.change, before };
      const next: PanelPage = {
        ...pageRef.current,
        blocks: pageRef.current.blocks.map((b) =>
          b.id === change.blockId ? change.after : b,
        ),
      };
      setPage(next);
      pageRef.current = next;
      patchTurn(turn.id, { changeState: "applied" });
      const label = blockLabel(before);
      setLastApplied({ turnId: turn.id, change, label });
      flashTint(change.blockId);
      setAnnouncement(optsRef.current.labels.appliedStatus(label));
      setFocusSignal({ target: "undo", nonce: Date.now() });
      optsRef.current.onApply?.(change, next);
    },
    [flashTint, patchTurn],
  );

  const undoChange = useCallback(() => {
    if (!lastApplied) return;
    const { change, label, turnId } = lastApplied;
    const next: PanelPage = {
      ...pageRef.current,
      blocks: pageRef.current.blocks.map((b) =>
        b.id === change.blockId ? change.before : b,
      ),
    };
    setPage(next);
    pageRef.current = next;
    patchTurn(turnId, { changeState: "undone" });
    setLastApplied(null);
    flashTint(change.blockId);
    setAnnouncement(optsRef.current.labels.undoneStatus(label));
    setFocusSignal({ target: "apply", turnId, nonce: Date.now() });
    optsRef.current.onUndo?.(change, next);
  }, [flashTint, lastApplied, patchTurn]);

  const discardChange = useCallback(
    (turn: Turn) => {
      if (!turn.change) return;
      patchTurn(turn.id, { changeState: "discarded" });
      const block = pageRef.current.blocks.find(
        (b) => b.id === turn.change!.blockId,
      );
      setAnnouncement(
        optsRef.current.labels.discardedStatus(blockLabel(block)),
      );
      setFocusSignal({ target: "composer", nonce: Date.now() });
    },
    [patchTurn],
  );

  const addSelection = useCallback((sel: PanelSelection) => {
    setSelection(sel);
    setAnnouncement(optsRef.current.labels.selectionAdded(sel.label));
  }, []);

  return {
    page,
    turns,
    busy,
    selection,
    setSelection,
    addSelection,
    announcement,
    lastApplied,
    tintBlockId,
    focusSignal,
    ask,
    stop,
    applyChange,
    undoChange,
    discardChange,
  };
}
