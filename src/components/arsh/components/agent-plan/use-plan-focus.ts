"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type PlanFocusTarget =
  | { target: "pause" }
  | { target: "add" }
  | { target: "grip"; id: string }
  | { target: "title"; id: string; selection?: [number, number] };

type FocusRequest = PlanFocusTarget & { seq: number };

/**
 * Owns the root ref, the single polite live region and deferred focus handoff.
 * A request retries across a short animation window so focus can land on a control
 * that mounts after an exiting footer finishes.
 */
export function usePlanFocus() {
  const rootRef = useRef<HTMLElement>(null);
  const seqRef = useRef(0);
  const [request, setRequest] = useState<FocusRequest | null>(null);
  const [live, setLive] = useState({ text: "", seq: 0 });

  const announce = useCallback((text: string) => {
    setLive(previous => ({ text, seq: previous.seq + 1 }));
  }, []);

  const requestFocus = useCallback((next: PlanFocusTarget) => {
    seqRef.current += 1;
    setRequest({ ...next, seq: seqRef.current });
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!request || !root) return;

    const findStep = (id: string) => {
      const nodes = root.querySelectorAll<HTMLElement>("[data-plan-step]");
      for (const node of nodes) {
        if (node.dataset.planStep === id) return node;
      }
      return null;
    };

    const locate = (): HTMLElement | null => {
      switch (request.target) {
        case "pause":
          return root.querySelector<HTMLElement>("[data-plan-pause]");
        case "add":
          return root.querySelector<HTMLElement>("[data-plan-add]");
        case "grip": {
          const row = findStep(request.id);
          return row?.querySelector<HTMLElement>("[data-plan-grip]") ?? null;
        }
        case "title": {
          const row = findStep(request.id);
          return row?.querySelector<HTMLElement>("[data-plan-title]") ?? null;
        }
      }
    };

    let timer = 0;
    const started = performance.now();
    const attempt = () => {
      const node = locate();
      if (node) {
        node.focus();
        if (
          request.target === "title" &&
          request.selection &&
          node instanceof HTMLTextAreaElement
        ) {
          node.setSelectionRange(request.selection[0], request.selection[1]);
        }
        setRequest(null);
        return;
      }
      if (performance.now() - started < 1800) {
        timer = window.setTimeout(attempt, 24);
      } else {
        setRequest(null);
      }
    };
    attempt();
    return () => window.clearTimeout(timer);
  }, [request]);

  return { rootRef, live, announce, requestFocus };
}
