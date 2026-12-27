"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isAbortError } from "./async";
import { simulateAsk } from "./simulate";
import type {
  AiCommandAction,
  AiCommandAnswer,
  AiCommandAsk,
  AiCommandAskContext,
  AiCommandLabels,
  AiCommandSource,
} from "./types";

export type AskPhase = "idle" | "thinking" | "writing" | "done" | "error";

export interface AskState {
  question: string;
  phase: AskPhase;
  text: string;
  chunks: string[];
  sources: AiCommandSource[];
  actions: AiCommandAction[];
  elapsedMs: number;
}

export const EMPTY_ASK: AskState = {
  question: "",
  phase: "idle",
  text: "",
  chunks: [],
  sources: [],
  actions: [],
  elapsedMs: 0,
};

interface UseAnswerOptions {
  labels: AiCommandLabels;
  reduced: boolean;
  onAsk?: AiCommandAsk;
  announce: (text: string) => void;
  onBeforeAsk?: () => void;
}

/** Owns the streamed answer lifecycle and exposes a small control surface for the palette. */
export function useAnswer({ labels, reduced, onAsk, announce, onBeforeAsk }: UseAnswerOptions) {
  const [ask, setAsk] = useState<AskState>(EMPTY_ASK);
  const askRef = useRef(ask);
  const latest = useRef({ labels, reduced, onAsk, announce, onBeforeAsk });
  useEffect(() => {
    askRef.current = ask;
    latest.current = { labels, reduced, onAsk, announce, onBeforeAsk };
  });

  const runRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const waiters = useRef<Array<() => void>>([]);

  const settle = useCallback(() => {
    const pending = waiters.current;
    waiters.current = [];
    pending.forEach((resolve) => resolve());
  }, []);

  const abort = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    settle();
  }, [settle]);

  const reset = useCallback(() => {
    abort();
    setAsk(EMPTY_ASK);
  }, [abort]);

  const waitForAnswer = useCallback(
    () => new Promise<void>((resolve) => waiters.current.push(resolve)),
    [],
  );

  const askQuestion = useCallback(
    (raw: string) => {
      const question = raw.trim();
      if (!question) return;
      const current = latest.current;
      abort();
      current.onBeforeAsk?.();
      runRef.current += 1;
      const runId = runRef.current;
      const controller = new AbortController();
      abortRef.current = controller;
      const started = performance.now();
      setAsk({ question, phase: "thinking", text: "", chunks: [], sources: [], actions: [], elapsedMs: 0 });
      current.announce(current.labels.asked(question));

      let streamed = "";
      let streamedSources: AiCommandSource[] = [];
      const context: AiCommandAskContext = {
        signal: controller.signal,
        append: (delta) => {
          if (controller.signal.aborted || !delta) return;
          streamed += delta;
          setAsk((prev) =>
            prev.phase === "thinking" || prev.phase === "writing"
              ? { ...prev, phase: "writing", text: streamed, chunks: [...prev.chunks, delta] }
              : prev,
          );
        },
        setSources: (sources) => {
          streamedSources = sources;
          if (!controller.signal.aborted) setAsk((prev) => ({ ...prev, sources }));
        },
      };

      const handler = current.onAsk;
      const execute = (): Promise<AiCommandAnswer | void> =>
        handler ? handler(question, context) : simulateAsk(question, context, current.reduced, current.labels);

      void (async () => {
        try {
          const result = await execute();
          if (controller.signal.aborted || runRef.current !== runId) return;
          const nextLabels = latest.current.labels;
          const text = result?.text ? result.text : streamed;
          const actions = result?.actions ?? [];
          const sources = result?.sources ?? streamedSources;
          const elapsedMs = performance.now() - started;
          setAsk((prev) => ({ ...prev, phase: "done", text, sources, actions, elapsedMs }));
          nextLabels && latest.current.announce(nextLabels.answerReady(actions.length, text));
        } catch (error) {
          if (isAbortError(error) || controller.signal.aborted || runRef.current !== runId) return;
          const elapsedMs = performance.now() - started;
          setAsk((prev) => ({ ...prev, phase: "error", elapsedMs }));
          const nextLabels = latest.current.labels;
          latest.current.announce(nextLabels.errorTitle);
        } finally {
          if (runRef.current === runId) {
            if (abortRef.current === controller) abortRef.current = null;
            settle();
          }
        }
      })();
    },
    [abort, settle],
  );

  const retryAnswer = useCallback(() => {
    const question = askRef.current.question;
    if (question) askQuestion(question);
  }, [askQuestion]);

  useEffect(() => () => abortRef.current?.abort(), []);

  return {
    ask,
    reset,
    askQuestion,
    retryAnswer,
    waitForAnswer,
    getActions: () => askRef.current.actions,
  };
}
