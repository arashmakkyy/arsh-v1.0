import { useCallback, useEffect, useRef, useState } from "react";
import { simulatedReply } from "./sample-data";
import { findTokens } from "./tokens";
import type {
  AiComposerLabels,
  AiComposerProps,
  ComposerMessage,
  ComposerModel,
  ThreadTurn,
} from "./types";

const WORD_MS = 34;

export function useThread(
  labels: AiComposerLabels,
  onSend: AiComposerProps["onSend"],
  announce: (msg: string) => void,
) {
  const [turns, setTurns] = useState<ThreadTurn[]>([]);
  const [progress, setProgress] = useState(0);
  const abortRef = useRef<AbortController | null>(null);
  const rafRef = useRef(0);
  const idRef = useRef(1);
  const labelsRef = useRef(labels);
  labelsRef.current = labels;

  const busy = turns.some(t => ["thinking", "searching", "streaming"].includes(t.phase));

  const patch = useCallback((id: number, part: Partial<ThreadTurn>) => {
    setTurns(prev => prev.map(t => (t.id === id ? { ...t, ...part } : t)));
  }, []);

  const stop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  useEffect(
    () => () => {
      abortRef.current?.abort();
      cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const run = useCallback(
    async (turn: ThreadTurn) => {
      const controller = new AbortController();
      abortRef.current = controller;
      const { signal } = controller;
      const message = turn.message;
      const wait = (ms: number) =>
        new Promise<void>(resolve => {
          const t = window.setTimeout(resolve, ms);
          signal.addEventListener("abort", () => {
            window.clearTimeout(t);
            resolve();
          }, { once: true });
        });
      setProgress(0.04);
      // Pre-token phase: searching / extended thinking / brief thinking.
      if (message.webSearch) {
        patch(turn.id, { phase: "searching" });
        await wait(950);
        if (!signal.aborted) patch(turn.id, { phaseNote: labelsRef.current.searchedSites(6) });
      } else if (message.thinking) {
        patch(turn.id, { phase: "thinking" });
        await wait(1050);
        if (!signal.aborted) patch(turn.id, { phaseNote: labelsRef.current.thoughtFor(1) });
      } else {
        patch(turn.id, { phase: "thinking" });
        await wait(480);
      }
      if (signal.aborted) {
        patch(turn.id, { phase: "stopped" });
        announce(labelsRef.current.status.replyStopped);
        return;
      }
      patch(turn.id, { phase: "streaming" });
      // Collect the reply: real iterable, or the simulated script.
      let full = "";
      let streamDone = false;
      let streamError: string | undefined;
      const result = onSend?.(message, { signal });
      if (result && typeof result === "object" && Symbol.asyncIterator in result) {
        void (async () => {
          try {
            for await (const delta of result as AsyncIterable<string>) {
              full += delta;
              if (signal.aborted) break;
            }
          } catch (err) {
            if (!signal.aborted) streamError = err instanceof Error ? err.message : undefined;
          } finally {
            streamDone = true;
          }
        })();
      } else {
        if (result && typeof result === "object" && "then" in result) {
          void (result as Promise<void>).catch(err => {
            if (!signal.aborted) streamError = err instanceof Error ? err.message : undefined;
          });
        }
        full = simulatedReply(message.text);
        streamDone = true;
        announce(labelsRef.current.status.simulatedReply);
      }
      // Word-chunk reveal on an animation-frame clock.
      let revealed = 0;
      let last = performance.now();
      await new Promise<void>(resolve => {
        const tick = (now: number) => {
          if (signal.aborted) return resolve();
          if (now - last >= WORD_MS) {
            last = now;
            const words = full.split(/(?<=\s)/);
            const total = words.length;
            const step = streamDone && total - revealed > 24 ? 6 : 3;
            revealed = Math.min(total, revealed + step);
            patch(turn.id, { reply: words.slice(0, revealed).join("") });
            setProgress(streamDone ? revealed / Math.max(1, total) : Math.min(0.92, revealed / (revealed + 40)));
            if (streamDone && revealed >= total) return resolve();
          }
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      });
      if (signal.aborted) {
        patch(turn.id, { phase: "stopped" });
        announce(labelsRef.current.status.replyStopped);
      } else if (streamError !== undefined) {
        patch(turn.id, { phase: "error", error: streamError || labelsRef.current.replyError });
      } else {
        patch(turn.id, { phase: "done", reply: full });
        announce(labelsRef.current.status.replyFinished);
      }
      setProgress(0);
    },
    [announce, onSend, patch],
  );

  const send = useCallback(
    (message: ComposerMessage, model: ComposerModel) => {
      const turn: ThreadTurn = {
        id: idRef.current++,
        userText: message.text,
        tokens: message.tokens.length ? message.tokens : findTokens(message.text),
        attachments: message.attachments,
        modelName: model.name,
        mark: model.mark,
        phase: "thinking",
        reply: "",
        message,
      };
      setTurns(prev => [...prev, turn]);
      void run(turn);
    },
    [run],
  );

  const retry = useCallback(
    (turn: ThreadTurn) => {
      patch(turn.id, { phase: "thinking", reply: "", phaseNote: undefined, error: undefined });
      void run({ ...turn, reply: "", phaseNote: undefined });
    },
    [patch, run],
  );

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setTurns([]);
    setProgress(0);
  }, []);

  return { turns, busy, progress, send, retry, stop, reset };
}
