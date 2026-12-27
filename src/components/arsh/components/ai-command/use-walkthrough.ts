"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { isAbortError, sleep } from "./async";
import { questionKey } from "./rows";
import type { AiCommandAction } from "./types";

export interface WalkthroughApi {
  enterSearch: () => void;
  enterAsk: () => void;
  backToSearch: () => void;
  setQuery: (query: string) => void;
  setActiveKey: (key: string | null) => void;
  ask: (question: string) => void;
  runAction: (action: AiCommandAction) => void;
  waitForAnswer: () => Promise<void>;
  waitForAction: (id: string) => Promise<void>;
  getQuestions: () => string[];
  getActions: () => AiCommandAction[];
}

async function typeQuery(api: WalkthroughApi, text: string, signal: AbortSignal) {
  for (let index = 1; index <= text.length; index += 1) {
    api.setQuery(text.slice(0, index));
    await sleep(95, signal);
  }
}

async function runWalkthrough(api: WalkthroughApi, signal: AbortSignal) {
  while (!signal.aborted) {
    api.backToSearch();
    api.setQuery("");
    api.setActiveKey(null);
    await sleep(700, signal);

    await typeQuery(api, "inv", signal);
    await sleep(650, signal);

    api.setQuery("");
    await sleep(420, signal);
    api.enterAsk();
    api.setQuery("");
    await sleep(700, signal);

    const questions = api.getQuestions();
    const firstQuestion = questions[0];
    if (!firstQuestion) {
      await sleep(1200, signal);
      continue;
    }
    const firstKey = questionKey(firstQuestion);
    const resolvedSecondKey = questions[1] ? questionKey(questions[1]) : firstKey;
    api.setActiveKey(firstKey);
    await sleep(620, signal);
    api.setActiveKey(resolvedSecondKey);
    await sleep(620, signal);
    api.setActiveKey(firstKey);
    await sleep(420, signal);

    const question = firstQuestion;
    api.setQuery(question);
    const answerDone = api.waitForAnswer();
    api.ask(question);
    await answerDone;
    await sleep(900, signal);

    const action = api.getActions()[0];
    if (action) {
      const actionDone = api.waitForAction(action.id);
      api.runAction(action);
      await actionDone;
      await sleep(1500, signal);
    }
  }
}

export interface UseWalkthroughOptions {
  enabled: boolean;
  reduced: boolean;
  rootRef: RefObject<HTMLDivElement | null>;
  api: WalkthroughApi;
}

/**
 * Plays the looping sample walkthrough while the palette is on screen.
 * Pauses and resets off screen, and stops for good on the first real interaction.
 */
export function useWalkthrough({ enabled, reduced, rootRef, api }: UseWalkthroughOptions) {
  const [stopped, setStopped] = useState(false);
  const apiRef = useRef(api);
  useEffect(() => {
    apiRef.current = api;
  });
  const stop = useCallback(() => setStopped(true), []);

  useEffect(() => {
    if (!enabled || reduced || stopped) return;
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    let controller: AbortController | null = null;
    let visible = false;
    let disposed = false;

    const cancel = () => {
      controller?.abort();
      controller = null;
    };

    const resetView = () => {
      const current = apiRef.current;
      current.backToSearch();
      current.setQuery("");
      current.setActiveKey(null);
    };

    const start = () => {
      if (disposed || controller) return;
      cancel();
      resetView();
      const next = new AbortController();
      controller = next;
      void runWalkthrough(apiRef.current, next.signal)
        .catch((error) => {
          if (!isAbortError(error)) resetView();
        })
        .finally(() => {
          if (controller === next) controller = null;
        });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        if (entry.isIntersecting) {
          if (!visible) {
            visible = true;
            start();
          }
        } else if (visible) {
          visible = false;
          cancel();
          resetView();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(root);

    return () => {
      disposed = true;
      cancel();
      observer.disconnect();
    };
  }, [enabled, reduced, stopped, rootRef]);

  return { stop };
}
