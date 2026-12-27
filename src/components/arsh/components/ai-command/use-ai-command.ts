"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import type {
  AiCommandAction,
  AiCommandAsk,
  AiCommandLabels,
  AiCommandMode,
  AiCommandSource,
} from "./types";
import { useActions } from "./use-actions";
import { useAnswer } from "./use-answer";

export interface LiveMessage {
  seq: number;
  text: string;
}

export interface UseAiCommandOptions {
  onAsk?: AiCommandAsk;
  onAction?: (action: AiCommandAction, result: string) => void;
  onSourceSelect?: (source: AiCommandSource) => void;
  onModeChange?: (mode: AiCommandMode) => void;
  defaultMode?: AiCommandMode;
  defaultQuery?: string;
  labels: AiCommandLabels;
  reduced: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
}

/** Owns mode, query, announcements and connects the answer lifecycle to the action runner. */
export function useAiCommand(options: UseAiCommandOptions) {
  const { defaultMode = "search", defaultQuery = "", inputRef } = options;
  const [mode, setModeState] = useState<AiCommandMode>(defaultMode);
  const [query, setQuery] = useState(defaultQuery);
  const [live, setLive] = useState<LiveMessage>({ seq: 0, text: "" });
  const [activeSourceId, setActiveSourceId] = useState<string | null>(null);
  const latest = useRef(options);
  useEffect(() => {
    latest.current = options;
  });
  const modeRef = useRef(mode);
  const seqRef = useRef(0);

  const announce = useCallback((text: string) => {
    if (!text) return;
    seqRef.current += 1;
    setLive({ seq: seqRef.current, text });
  }, []);

  const { actionStates, runAction, resetActions, waitForAction } = useActions({
    labels: options.labels,
    announce,
    onAction: options.onAction,
  });

  const beforeAsk = useCallback(() => {
    resetActions();
    setActiveSourceId(null);
  }, [resetActions]);

  const answer = useAnswer({
    labels: options.labels,
    reduced: options.reduced,
    onAsk: options.onAsk,
    announce,
    onBeforeAsk: beforeAsk,
  });

  const changeMode = useCallback((next: AiCommandMode) => {
    if (modeRef.current === next) return;
    modeRef.current = next;
    setModeState(next);
    latest.current.onModeChange?.(next);
  }, []);

  const focusInput = useCallback(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, [inputRef]);

  const enterAsk = useCallback(
    (prefill?: string) => {
      changeMode("ask");
      if (prefill !== undefined) setQuery(prefill);
      focusInput();
    },
    [changeMode, focusInput],
  );

  const backToSearch = useCallback(() => {
    answer.reset();
    resetActions();
    setActiveSourceId(null);
    changeMode("search");
    setQuery("");
    focusInput();
  }, [answer.reset, changeMode, focusInput, resetActions]);

  const askQuestion = useCallback(
    (raw: string) => {
      setActiveSourceId(null);
      answer.askQuestion(raw);
      focusInput();
    },
    [answer.askQuestion, focusInput],
  );

  const retryAnswer = useCallback(() => {
    setActiveSourceId(null);
    answer.retryAnswer();
    focusInput();
  }, [answer.retryAnswer, focusInput]);

  const selectSource = useCallback((source: AiCommandSource) => {
    if (source.href) {
      window.open(source.href, "_blank", "noopener,noreferrer");
      return;
    }
    latest.current.onSourceSelect?.(source);
  }, []);

  return {
    mode,
    query,
    setQuery,
    ask: answer.ask,
    actionStates,
    live,
    activeSourceId,
    setActiveSourceId,
    announce,
    changeMode,
    enterAsk,
    backToSearch,
    askQuestion,
    retryAnswer,
    runAction,
    selectSource,
    waitForAnswer: answer.waitForAnswer,
    waitForAction,
    getActions: answer.getActions,
  };
}

export type AiCommandController = ReturnType<typeof useAiCommand>;
