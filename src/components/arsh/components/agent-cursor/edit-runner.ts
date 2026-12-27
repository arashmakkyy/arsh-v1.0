import { applyEdit, chunkText } from "./helpers";
import type { PausableClock } from "./clock";
import type { AgentEdit, DocBlock, EditStep, StreamingState } from "./types";

export interface PlaybackOptions {
  clock: PausableClock;
  speed: number;
  reduced: boolean;
  isStale: () => boolean;
  baseline: DocBlock[];
  edits: AgentEdit[];
  measureLines: (blockId: string) => number;
  onEditStart: (edit: AgentEdit) => void;
  setDoc: (blocks: DocBlock[]) => void;
  setEditIndex: (index: number) => void;
  setEditStep: (step: EditStep) => void;
  setStreaming: (state: StreamingState | null) => void;
  setFlag: (flag: { blockId: string; find: string } | null) => void;
}

/** Plays edits in order. Every await is guarded by the run id and clock cancellation. */
export async function playEdits(options: PlaybackOptions): Promise<void> {
  const {
    clock,
    speed,
    reduced,
    isStale,
    edits,
    measureLines,
    onEditStart,
    setDoc,
    setEditIndex,
    setEditStep,
    setStreaming,
    setFlag,
  } = options;
  const stopped = () => isStale() || clock.isCancelled;
  let working = [...options.baseline];

  for (let index = 0; index < edits.length; index += 1) {
    const edit = edits[index];
    if (!edit || stopped()) return;
    setEditIndex(index);
    setStreaming(null);
    setFlag(null);
    onEditStart(edit);

    if (edit.type === "rewrite") {
      setEditStep("select");
      const lines = Math.max(1, measureLines(edit.blockId));
      await clock.sleep(reduced ? 80 : (420 + lines * 140) / speed);
      if (stopped()) return;
      if (reduced) {
        working = applyEdit(working, edit);
        setDoc(working);
        setEditStep("idle");
      } else {
        setEditStep("fade");
        await clock.sleep(110 / speed);
        if (stopped()) return;
        setEditStep("stream");
        const chunks = chunkText(edit.text);
        const total = chunks.length;
        setStreaming({ blockId: edit.blockId, chunks, shown: total > 0 ? 1 : 0 });
        for (let shown = 2; shown <= total; shown += 1) {
          await clock.sleep(34 / speed);
          if (stopped()) return;
          setStreaming({ blockId: edit.blockId, chunks, shown });
        }
        working = applyEdit(working, edit);
        setDoc(working);
        setStreaming(null);
        setEditStep("idle");
      }
    } else if (edit.type === "insert") {
      working = applyEdit(working, edit);
      setDoc(working);
      setEditStep("grow");
      await clock.sleep(reduced ? 40 : 380 / speed);
      if (stopped()) return;
      setEditStep("idle");
    } else {
      setFlag({ blockId: edit.blockId, find: edit.find });
      setEditStep("flag");
      await clock.sleep(reduced ? 120 : 520 / speed);
      if (stopped()) return;
      working = applyEdit(working, edit);
      setDoc(working);
      setFlag(null);
      setEditStep("idle");
    }

    if (stopped()) return;
    await clock.sleep(reduced ? 30 : 160 / speed);
  }
}
