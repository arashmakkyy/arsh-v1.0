import { playEdits } from "./edit-runner";
import { sanitizeEdits, sectionFor } from "./helpers";
import type { EngineOptions } from "./engine-types";
import type { LabelContext } from "./labels";
import type { PausableClock } from "./clock";
import type { AgentCursorPhase, AgentEdit, DocBlock, EditStep, StreamingState } from "./types";

export interface RunSetters {
  setPhase: (phase: AgentCursorPhase) => void;
  setDoc: (blocks: DocBlock[]) => void;
  setLoadedEdits: (edits: AgentEdit[]) => void;
  setEditIndex: (index: number) => void;
  setEditStep: (step: EditStep) => void;
  setStreaming: (state: StreamingState | null) => void;
  setFlag: (flag: { blockId: string; find: string } | null) => void;
  setError: (message: string | null) => void;
}

export interface RunRequest {
  clock: PausableClock;
  controller: AbortController;
  isStale: () => boolean;
  base: DocBlock[];
  options: EngineOptions;
  loadedEditsRef: { current: AgentEdit[] };
  latest: { current: EngineOptions };
  announce: (phase: AgentCursorPhase, ctx?: Partial<LabelContext>) => void;
  clearTransient: () => void;
  setters: RunSetters;
}

/** Loads edits (from `run` or the static list), plays them, then hands over to review. */
export async function executeRun(request: RunRequest): Promise<void> {
  const { clock, controller, isStale, base, options, loadedEditsRef, latest, announce, clearTransient, setters } =
    request;
  try {
    let result: AgentEdit[];
    if (options.run) {
      result = sanitizeEdits(await options.run(controller.signal));
    } else {
      await clock.sleep(options.reduced ? 60 : 700 / options.speed);
      result = sanitizeEdits(options.edits);
    }
    if (isStale()) return;
    if (result.length === 0) {
      setters.setPhase("empty");
      announce("empty");
      return;
    }
    loadedEditsRef.current = result;
    setters.setLoadedEdits(result);
    setters.setPhase("editing");
    await playEdits({
      clock,
      speed: options.speed,
      reduced: options.reduced,
      isStale,
      baseline: base,
      edits: result,
      measureLines: (id) => latest.current.measureLines(id),
      onEditStart: (edit) =>
        announce("editing", {
          edit,
          editCount: result.length,
          blockType: edit.type === "insert" ? edit.block.type : undefined,
          section: sectionFor(base, edit),
        }),
      setDoc: setters.setDoc,
      setEditIndex: setters.setEditIndex,
      setEditStep: setters.setEditStep,
      setStreaming: setters.setStreaming,
      setFlag: setters.setFlag,
    });
    if (isStale()) return;
    setters.setPhase("review");
    clearTransient();
    announce("review", { editCount: result.length });
  } catch (err) {
    if (isStale()) return;
    const message = err instanceof Error && err.message ? err.message : "Something went wrong.";
    setters.setDoc(base);
    clearTransient();
    setters.setError(message);
    setters.setPhase("error");
    announce("error", { error: message });
  }
}
