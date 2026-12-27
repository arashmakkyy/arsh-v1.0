"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isAbortError } from "./async";
import type { ActionState } from "./rows";
import type { AiCommandAction, AiCommandLabels } from "./types";

export interface ActionRecord {
  state: ActionState;
  result?: string;
}

export interface UseActionsOptions {
  labels: AiCommandLabels;
  announce: (text: string) => void;
  onAction?: (action: AiCommandAction, result: string) => void;
}

/** Runs suggested actions in place: idle, running, done or error, with abort and wait support. */
export function useActions({ labels, announce, onAction }: UseActionsOptions) {
  const [actionStates, setActionStates] = useState<Record<string, ActionRecord>>({});
  const statesRef = useRef<Record<string, ActionRecord>>({});
  const abortsRef = useRef(new Map<string, AbortController>());
  const waitersRef = useRef(new Map<string, Array<() => void>>());
  const latest = useRef({ labels, announce, onAction });
  useEffect(() => {
    latest.current = { labels, announce, onAction };
  });

  const commit = useCallback((next: Record<string, ActionRecord>) => {
    statesRef.current = next;
    setActionStates(next);
  }, []);

  const settle = useCallback((id: string) => {
    const waiters = waitersRef.current.get(id);
    if (!waiters) return;
    waitersRef.current.delete(id);
    waiters.forEach((resolve) => resolve());
  }, []);

  const waitForAction = useCallback(
    (id: string) =>
      new Promise<void>((resolve) => {
        const list = waitersRef.current.get(id) ?? [];
        list.push(resolve);
        waitersRef.current.set(id, list);
      }),
    [],
  );

  const abortActions = useCallback(() => {
    abortsRef.current.forEach((controller) => controller.abort());
    abortsRef.current.clear();
    waitersRef.current.forEach((waiters) => waiters.forEach((resolve) => resolve()));
    waitersRef.current.clear();
  }, []);

  const resetActions = useCallback(() => {
    abortActions();
    commit({});
  }, [abortActions, commit]);

  const runAction = useCallback(
    (action: AiCommandAction) => {
      const current = statesRef.current[action.id]?.state;
      if (current === "running" || current === "done") return;
      const { labels: text, announce: say, onAction: notify } = latest.current;
      const doneLabel = action.doneLabel ?? action.label;
      if (!action.run) {
        commit({ ...statesRef.current, [action.id]: { state: "done", result: doneLabel } });
        say(text.actionDone(doneLabel));
        notify?.(action, doneLabel);
        settle(action.id);
        return;
      }
      const controller = new AbortController();
      abortsRef.current.set(action.id, controller);
      commit({ ...statesRef.current, [action.id]: { state: "running" } });
      say(text.actionRunning(action.runningLabel ?? action.label));
      void (async () => {
        try {
          const result = await action.run?.(controller.signal);
          if (controller.signal.aborted) return;
          const finalResult = result || doneLabel;
          commit({ ...statesRef.current, [action.id]: { state: "done", result: finalResult } });
          const current = latest.current;
          const spoken = action.doneMeta ? `${finalResult}. ${action.doneMeta}` : finalResult;
          current.announce(current.labels.actionDone(spoken));
          current.onAction?.(action, finalResult);
        } catch (error) {
          if (isAbortError(error) || controller.signal.aborted) return;
          commit({ ...statesRef.current, [action.id]: { state: "error" } });
          const current = latest.current;
          current.announce(current.labels.actionError(action.errorLabel ?? action.label));
        } finally {
          if (abortsRef.current.get(action.id) === controller) abortsRef.current.delete(action.id);
          if (!controller.signal.aborted) settle(action.id);
        }
      })();
    },
    [commit, settle],
  );

  useEffect(
    () => () => {
      abortsRef.current.forEach((controller) => controller.abort());
      abortsRef.current.clear();
    },
    [],
  );

  return { actionStates, runAction, resetActions, waitForAction };
}
