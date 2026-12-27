"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { toMs } from "./labels";
import type { AgentStatusState } from "./types";

export interface RunClockInput {
  status: AgentStatusState;
  startedAt?: number | Date;
  endedAt?: number | Date;
}

interface ClockStore {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => number;
  sync: (input: { startedAt?: number; status: AgentStatusState; endedAt?: number }) => void;
  since: (from: number | undefined, until: number) => number;
}

function createClockStore(): ClockStore {
  let startedAt: number | undefined;
  let cutoff: number | undefined;
  let snapshot = Date.now();
  let active = false;
  let interval = 0;
  const spans: Array<[number, number?]> = [];
  const listeners = new Set<() => void>();
  const openSpan = () => {
    const last = spans[spans.length - 1];
    return last && last[1] === undefined ? last : undefined;
  };
  const publish = () => {
    const next = cutoff ?? openSpan()?.[0] ?? Date.now();
    if (next === snapshot) return;
    snapshot = next;
    listeners.forEach(listener => listener());
  };
  const schedule = () => {
    window.clearInterval(interval);
    if (active && listeners.size > 0) interval = window.setInterval(publish, 250);
  };
  return {
    subscribe(listener) {
      listeners.add(listener);
      schedule();
      publish();
      return () => {
        listeners.delete(listener);
        schedule();
      };
    },
    getSnapshot: () => snapshot,
    sync(input) {
      const at = Date.now();
      if (input.startedAt !== startedAt) {
        startedAt = input.startedAt;
        spans.length = 0;
        cutoff = undefined;
      }
      const excluded = input.status === "paused" || input.status === "failed";
      const open = openSpan();
      if (excluded && !open) spans.push([at, undefined]);
      if (!excluded && open) open[1] = at;
      cutoff =
        input.status === "done" || input.status === "stopped"
          ? (input.endedAt ?? cutoff ?? at)
          : undefined;
      active = input.status === "working" || input.status === "needs-input";
      schedule();
      publish();
    },
    since(from, until) {
      if (from === undefined) return 0;
      let excluded = 0;
      for (const [start, end] of spans) {
        excluded += Math.max(0, Math.min(end ?? until, until) - Math.max(start, from));
      }
      return Math.max(0, until - from - excluded);
    },
  };
}

export function useRunClock({ status, startedAt, endedAt }: RunClockInput) {
  const startedMs = toMs(startedAt);
  const endedMs = toMs(endedAt);
  const storeRef = useRef<ClockStore | null>(null);
  if (!storeRef.current) storeRef.current = createClockStore();
  const store = storeRef.current;
  const now = useSyncExternalStore(store.subscribe, store.getSnapshot, () => 0);
  useEffect(() => {
    store.sync({ startedAt: startedMs, status, endedAt: endedMs });
  }, [store, startedMs, status, endedMs]);
  const since = (start?: number | Date) => store.since(toMs(start), now);
  const elapsedMs = startedMs === undefined ? undefined : store.since(startedMs, now);
  return { now, elapsedMs, since };
}
