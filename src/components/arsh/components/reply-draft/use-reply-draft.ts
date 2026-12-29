import { useCallback, useEffect, useRef, useState } from "react";
import type {
  ReplyDraftLength,
  ReplyDraftMessage,
  ReplyDraftMeta,
  ReplyDraftSuggestion,
  ReplyDraftTone,
} from "./types";

export type ReplyDraftPhase =
  | "empty"
  | "reading"
  | "writing"
  | "rewriting"
  | "ready"
  | "inserting"
  | "inserted"
  | "failed";

export interface ReplyDraftRunOptions {
  mode: "draft" | "rewrite";
  status: "reading" | "writing" | "drafting" | "rewriting";
  tone: ReplyDraftTone;
  length: ReplyDraftLength;
  suggestion?: ReplyDraftSuggestion;
  holdHeight?: boolean;
}

interface HookConfig {
  message: ReplyDraftMessage;
  generate: (request: {
    message: ReplyDraftMessage;
    tone: ReplyDraftTone;
    length: ReplyDraftLength;
    suggestion?: ReplyDraftSuggestion;
    mode: "draft" | "rewrite";
    previous: string;
    signal: AbortSignal;
  }) => Promise<string> | AsyncIterable<string>;
  onDraft?: (draft: string, meta: ReplyDraftMeta) => void;
  reducedMotion: boolean;
  announce: (kind: "drafting" | "ready" | "failed", meta: ReplyDraftMeta, error?: string) => void;
}

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });

/** Split text into 3–8 word chunks, keeping paragraph breaks attached. */
export function chunkText(text: string): string[] {
  const tokens = text.split(/(?<=\s)/);
  const chunks: string[] = [];
  let current = "";
  let words = 0;
  let target = 4;
  for (const token of tokens) {
    current += token;
    if (token.trim()) words += 1;
    if (words >= target) {
      chunks.push(current);
      current = "";
      words = 0;
      target = 3 + Math.floor(Math.random() * 6);
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export function useReplyDraft(config: HookConfig) {
  const [phase, setPhase] = useState<ReplyDraftPhase>("empty");
  const [status, setStatus] = useState<ReplyDraftRunOptions["status"]>("reading");
  const [chunks, setChunks] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [swapKey, setSwapKey] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);
  const [heldHeight, setHeldHeight] = useState<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const textRef = useRef("");
  const editedRef = useRef<string | null>(null);
  const configRef = useRef(config);
  configRef.current = config;

  const finish = useCallback((full: string, meta: ReplyDraftMeta) => {
    textRef.current = full;
    editedRef.current = null;
    setText(full);
    setChunks([]);
    setHeldHeight(null);
    setPhase("ready");
    configRef.current.onDraft?.(full, meta);
    configRef.current.announce("ready", meta);
  }, []);

  const run = useCallback(
    async (options: ReplyDraftRunOptions, currentHeight?: number) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const { signal } = controller;
      const meta: ReplyDraftMeta = {
        tone: options.tone,
        length: options.length,
        suggestion: options.suggestion,
      };
      const reduced = configRef.current.reducedMotion;
      setStatus(options.status);
      setFadingOut(false);
      if (options.holdHeight && currentHeight) setHeldHeight(currentHeight);
      try {
        if (options.status === "reading") {
          setPhase("reading");
          configRef.current.announce("drafting", meta);
          if (!reduced) await sleep(650, signal);
        } else if (options.mode === "draft") {
          configRef.current.announce("drafting", meta);
        }
        setPhase(options.mode === "rewrite" ? "rewriting" : "writing");
        const started = Date.now();
        const result = configRef.current.generate({
          message: configRef.current.message,
          tone: options.tone,
          length: options.length,
          suggestion: options.suggestion,
          mode: options.mode,
          previous: editedRef.current ?? textRef.current,
          signal,
        });

        if (options.mode === "rewrite") {
          let full = "";
          if (typeof result === "object" && result !== null && Symbol.asyncIterator in result) {
            for await (const part of result as AsyncIterable<string>) {
              if (signal.aborted) return;
              full += part;
            }
          } else {
            full = await (result as Promise<string>);
          }
          if (signal.aborted) return;
          if (!reduced) {
            const wait = 700 - (Date.now() - started);
            if (wait > 0) await sleep(wait, signal);
            setFadingOut(true);
            await sleep(100, signal);
          }
          setSwapKey((key) => key + 1);
          setFadingOut(false);
          finish(full, meta);
          return;
        }

        // Draft mode: stream chunks in.
        setChunks([]);
        let full = "";
        const push = (part: string) => {
          full += part;
          setChunks((prev) => [...prev, part]);
        };
        if (typeof result === "object" && result !== null && Symbol.asyncIterator in result) {
          for await (const part of result as AsyncIterable<string>) {
            if (signal.aborted) return;
            if (reduced) full += part;
            else push(part);
          }
        } else {
          const whole = await (result as Promise<string>);
          if (signal.aborted) return;
          if (reduced) {
            full = whole;
          } else {
            for (const part of chunkText(whole)) {
              if (signal.aborted) return;
              push(part);
              await sleep(34, signal);
            }
            full = whole;
          }
        }
        if (signal.aborted) return;
        finish(full, meta);
      } catch (error) {
        if (signal.aborted || (error instanceof DOMException && error.name === "AbortError")) return;
        setHeldHeight(null);
        setChunks([]);
        setPhase("failed");
        const message = error instanceof Error ? error.message : "The model timed out.";
        configRef.current.announce("failed", meta, message);
      }
    },
    [finish],
  );

  const setPhaseExternal = useCallback((next: ReplyDraftPhase) => setPhase(next), []);
  const noteEdit = useCallback((value: string) => {
    editedRef.current = value;
  }, []);
  const currentDraft = useCallback(() => editedRef.current ?? textRef.current, []);

  useEffect(() => () => abortRef.current?.abort(), []);

  return {
    phase,
    status,
    chunks,
    text,
    swapKey,
    fadingOut,
    heldHeight,
    run,
    setPhase: setPhaseExternal,
    noteEdit,
    currentDraft,
  };
}
