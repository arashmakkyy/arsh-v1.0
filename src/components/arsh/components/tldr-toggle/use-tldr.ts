import { useCallback, useEffect, useRef, useState } from "react";
import { simulateTldr, streamResult } from "./data";
import type {
  TldrArticle,
  TldrKeyPoint,
  TldrLabels,
  TldrLength,
  TldrMode,
  TldrSummarize,
} from "./types";
import { TLDR_POINT_COUNTS, TLDR_TARGET_WORDS } from "./types";

export type TldrStatus = "idle" | "thinking" | "writing" | "done" | "stopped" | "failed";

export interface TldrPointState extends TldrKeyPoint {
  done: boolean;
  chunks: string[];
}

export interface TldrView {
  status: TldrStatus;
  text: string;
  chunks: string[];
  points: TldrPointState[];
  error: string | null;
}

const EMPTY_VIEW: TldrView = { status: "idle", text: "", chunks: [], points: [], error: null };

function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

interface UseTldrOptions {
  article: TldrArticle;
  summarize?: TldrSummarize;
  modelName: string;
  mode: TldrMode;
  length: TldrLength;
  simulated: boolean;
  labels: TldrLabels;
  onComplete?: (result: {
    mode: "summary" | "points";
    length: TldrLength;
    text: string;
    points?: TldrKeyPoint[];
    words: number;
  }) => void;
}

export function useTldr(options: UseTldrOptions) {
  const { article, summarize, modelName, mode, length, simulated, labels } = options;
  const [view, setView] = useState<TldrView>(EMPTY_VIEW);
  const [announcement, setAnnouncement] = useState("");
  const cacheRef = useRef(new Map<string, TldrView>());
  const abortRef = useRef<AbortController | null>(null);
  const runIdRef = useRef(0);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const announce = useCallback((message: string) => {
    setAnnouncement("");
    requestAnimationFrame(() => setAnnouncement(message));
  }, []);

  const run = useCallback(
    async (runMode: "summary" | "points", runLength: TldrLength, force = false) => {
      const key = `${runMode}:${runLength}`;
      const cached = cacheRef.current.get(key);
      if (cached && !force) {
        setView(cached);
        announce(runMode === "summary" ? labels.savedSummary : labels.savedPoints);
        return;
      }
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const runId = ++runIdRef.current;
      const previous = force && cached ? cached : EMPTY_VIEW;
      setView({ ...previous, status: "thinking", error: null });
      announce(labels.summarizingWith(modelName));
      const request = {
        mode: runMode,
        length: runLength,
        targetWords: TLDR_TARGET_WORDS[runLength],
        pointCount: TLDR_POINT_COUNTS[runLength],
        article,
        signal: controller.signal,
      };
      let text = "";
      let chunks: string[] = [];
      let points: TldrPointState[] = [];
      let writing = false;
      const publish = (status: TldrStatus) => {
        if (runIdRef.current !== runId) return;
        setView({ status, text, chunks: [...chunks], points: points.map((p) => ({ ...p })), error: null });
      };
      try {
        const produced = summarize ? summarize(request) : simulateTldr(request);
        const iterable =
          produced instanceof Promise
            ? streamResult(await produced, controller.signal)
            : produced;
        for await (const event of iterable) {
          if (controller.signal.aborted) break;
          if (!writing) {
            writing = true;
            text = "";
            chunks = [];
            points = [];
          }
          if (event.type === "point") {
            points = points.map((point) => ({ ...point, done: true }));
            points.push({ text: "", source: event.source, done: false, chunks: [] });
          } else if (runMode === "points" && points.length > 0) {
            const last = points[points.length - 1]!;
            last.text += event.text;
            last.chunks = [...last.chunks, event.text];
            text = points.map((point) => point.text).join("\n");
          } else {
            text += event.text;
            chunks = [...chunks, event.text];
          }
          publish("writing");
        }
        if (controller.signal.aborted) return;
        points = points.map((point) => ({ ...point, done: true }));
        const doneView: TldrView = {
          status: "done",
          text,
          chunks,
          points,
          error: null,
        };
        cacheRef.current.set(key, doneView);
        if (runIdRef.current === runId) setView(doneView);
        const words = countWords(text);
        optionsRef.current.onComplete?.({
          mode: runMode,
          length: runLength,
          text,
          points:
            runMode === "points"
              ? points.map(({ text: pointText, source }) => ({ text: pointText, source }))
              : undefined,
          words,
        });
        const ready =
          runMode === "summary" ? labels.summaryReady(words) : labels.pointsReady(points.length);
        announce(simulated ? `${ready}. ${labels.simulatedNote}` : `${ready}.`);
      } catch (error) {
        if (controller.signal.aborted || runIdRef.current !== runId) return;
        const message =
          error instanceof Error ? error.message : "The model did not respond in time.";
        setView({ status: "failed", text: "", chunks: [], points: [], error: message });
        announce(labels.errorTitle);
      }
    },
    [announce, article, labels, modelName, simulated, summarize],
  );

  const stop = useCallback(() => {
    if (!abortRef.current) return;
    abortRef.current.abort();
    abortRef.current = null;
    runIdRef.current += 1;
    setView((current) => {
      const stopped: TldrView = {
        ...current,
        status: "stopped",
        points: current.points.map((point) => ({ ...point, done: true })),
      };
      if (mode !== "full") cacheRef.current.set(`${mode}:${length}`, stopped);
      return stopped;
    });
    announce(labels.stoppedAnnouncement);
  }, [announce, labels, length, mode]);

  const ensure = useCallback(
    (nextMode: TldrMode, nextLength: TldrLength) => {
      if (nextMode === "full") {
        abortRef.current?.abort();
        abortRef.current = null;
        runIdRef.current += 1;
        return;
      }
      void run(nextMode, nextLength);
    },
    [run],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && abortRef.current) stop();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stop]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    [],
  );

  return { view, announcement, run, stop, ensure };
}
