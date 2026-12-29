import { useCallback, useEffect, useRef, useState } from "react";
import { createSimulatedRecognizer } from "./recognizers";
import {
  DictationError,
  type DictationErrorCode,
  type DictationRecognizer,
  type DictationStatus,
  type DictationTranscript,
  type UseDictationOptions,
} from "./types";

export interface Dictation {
  status: DictationStatus;
  transcript: DictationTranscript;
  error: DictationErrorCode | undefined;
  startedAt: number | undefined;
  /** Live microphone level, 0 to 1. Read per frame; never re-renders. */
  levelRef: React.RefObject<number>;
  start: () => void;
  confirm: () => void;
  cancel: () => void;
  dismiss: () => void;
}

const EMPTY: DictationTranscript = { final: "", interim: "" };

/**
 * Headless dictation state machine: idle, starting, listening, processing,
 * then idle again — or denied and error when the recognizer refuses.
 */
export function useDictation(options: UseDictationOptions = {}): Dictation {
  const [status, setStatus] = useState<DictationStatus>("idle");
  const [transcript, setTranscript] = useState<DictationTranscript>(EMPTY);
  const [error, setError] = useState<DictationErrorCode | undefined>(undefined);
  const [startedAt, setStartedAt] = useState<number | undefined>(undefined);
  const levelRef = useRef(0);

  const optionsRef = useRef(options);
  optionsRef.current = options;
  const statusRef = useRef(status);
  statusRef.current = status;
  const sessionRef = useRef(0);
  const abortRef = useRef<AbortController | undefined>(undefined);
  const stopRef = useRef<(() => Promise<string>) | undefined>(undefined);
  const fallbackRef = useRef<DictationRecognizer | undefined>(undefined);
  const maxTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const setStatusBoth = useCallback(
    (next: DictationStatus, code?: DictationErrorCode) => {
      statusRef.current = next;
      setStatus(next);
      optionsRef.current.onStatusChange?.(next, code);
    },
    [],
  );

  const fail = useCallback(
    (code: DictationErrorCode) => {
      clearTimeout(maxTimerRef.current);
      abortRef.current?.abort();
      stopRef.current = undefined;
      levelRef.current = 0;
      setError(code);
      setTranscript(EMPTY);
      setStatusBoth(code === "not-allowed" ? "denied" : "error", code);
    },
    [setStatusBoth],
  );

  const confirm = useCallback(() => {
    const current = statusRef.current;
    if (current !== "listening" && current !== "starting") return;
    const session = sessionRef.current;
    clearTimeout(maxTimerRef.current);
    setStatusBoth("processing");
    const stop = stopRef.current;
    const finish = (text: string) => {
      if (sessionRef.current !== session) return;
      stopRef.current = undefined;
      levelRef.current = 0;
      setTranscript(EMPTY);
      setStartedAt(undefined);
      setStatusBoth("idle");
      if (text.trim()) optionsRef.current.onCommit?.(text.trim());
    };
    if (!stop) {
      finish("");
      return;
    }
    stop().then(finish, (err: unknown) => {
      if (sessionRef.current !== session) return;
      fail(err instanceof DictationError ? err.code : "unknown");
    });
  }, [fail, setStatusBoth]);
  const confirmRef = useRef(confirm);
  confirmRef.current = confirm;

  const start = useCallback(() => {
    const current = statusRef.current;
    if (current === "starting" || current === "listening" || current === "processing") return;
    const session = sessionRef.current + 1;
    sessionRef.current = session;
    const recognizer =
      optionsRef.current.recognizer ??
      (fallbackRef.current ??= createSimulatedRecognizer());
    const controller = new AbortController();
    abortRef.current = controller;
    setError(undefined);
    setTranscript(EMPTY);
    setStatusBoth("starting");

    recognizer(
      {
        onTranscript: (next) => {
          if (sessionRef.current !== session) return;
          setTranscript(next);
          optionsRef.current.onTranscript?.(next);
        },
        onLevel: (level) => {
          if (sessionRef.current === session) levelRef.current = level;
        },
        onSpeechEnd: () => {
          if (sessionRef.current === session) optionsRef.current.onSpeechEnd?.();
        },
        onError: (code) => {
          if (sessionRef.current === session) fail(code);
        },
      },
      controller.signal,
    ).then(
      (handle) => {
        if (sessionRef.current !== session) {
          controller.abort();
          return;
        }
        stopRef.current = handle.stop;
        setStartedAt(Date.now());
        setStatusBoth("listening");
        const max = optionsRef.current.maxDuration ?? 120;
        if (max > 0) {
          maxTimerRef.current = setTimeout(() => confirmRef.current(), max * 1000);
        }
      },
      (err: unknown) => {
        if (sessionRef.current !== session) return;
        fail(err instanceof DictationError ? err.code : "unknown");
      },
    );
  }, [fail, setStatusBoth]);

  const cancel = useCallback(() => {
    const current = statusRef.current;
    if (current !== "starting" && current !== "listening" && current !== "processing") return;
    sessionRef.current += 1;
    clearTimeout(maxTimerRef.current);
    abortRef.current?.abort();
    stopRef.current = undefined;
    levelRef.current = 0;
    setTranscript(EMPTY);
    setStartedAt(undefined);
    setStatusBoth("idle");
    optionsRef.current.onCancel?.();
  }, [setStatusBoth]);

  const dismiss = useCallback(() => {
    if (statusRef.current !== "denied" && statusRef.current !== "error") return;
    setError(undefined);
    setStatusBoth("idle");
  }, [setStatusBoth]);

  useEffect(
    () => () => {
      sessionRef.current += 1;
      clearTimeout(maxTimerRef.current);
      abortRef.current?.abort();
    },
    [],
  );

  return {
    status,
    transcript,
    error,
    startedAt,
    levelRef,
    start,
    confirm,
    cancel,
    dismiss,
  };
}
