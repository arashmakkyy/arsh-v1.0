import { useCallback, useEffect, useRef, useState } from "react";
import {
  applyEvent,
  initialState,
  type Lane,
  type OrchestratorState,
} from "./reducer";
import type {
  OrchestratorResult,
  OrchestratorRun,
  OrchestratorSubtask,
  OrchestratorWorker,
} from "./types";

export type { Lane, LaneStatus, LogRow, OrchestratorState, Phase } from "./reducer";

interface Options {
  goal: string;
  plan: OrchestratorSubtask[];
  workers: OrchestratorWorker[];
  run: OrchestratorRun;
  simulated: boolean;
  concurrencyRef: React.RefObject<number>;
  onComplete?: (result: OrchestratorResult) => void;
}

export function useOrchestrator(options: Options) {
  const [state, setState] = useState<OrchestratorState>(initialState);
  const [now, setNow] = useState(() => Date.now());
  const abortRef = useRef<AbortController | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    if (state.phase !== "planning" && state.phase !== "running" && state.phase !== "merging")
      return;
    const id = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(id);
  }, [state.phase]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const start = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const opts = optionsRef.current;
    const lanes: Lane[] = opts.plan.map((subtask, i) => ({
      subtask,
      worker:
        opts.workers.find((w) => w.id === subtask.workerId) ??
        opts.workers[i % opts.workers.length] ?? { id: "worker", name: "Worker" },
      status: "waiting",
      output: "",
      result: "",
      tokens: 0,
      cost: 0,
      startedAt: null,
      endedAt: null,
      toolStartedAt: null,
      retryEndsAt: null,
      log: [],
      toolCount: 0,
    }));
    setState({
      ...initialState,
      phase: "planning",
      lanes,
      startedAt: Date.now(),
      announcement: opts.simulated
        ? "Planning. This is a simulated run."
        : "Planning.",
    });
    void (async () => {
      try {
        for await (const event of opts.run({
          goal: opts.goal,
          plan: opts.plan,
          workers: opts.workers,
          concurrency: () => optionsRef.current.concurrencyRef.current ?? 4,
          signal: controller.signal,
        })) {
          if (controller.signal.aborted) return;
          setState((prev) => applyEvent(prev, event));
          if (event.type === "done") {
            const s = stateRef.current;
            const wallMs = Date.now() - (s.startedAt ?? Date.now());
            const laneMs = s.lanes.map((l) =>
              l.startedAt && l.endedAt ? l.endedAt - l.startedAt : 0,
            );
            const firstDispatch = Math.min(
              ...s.lanes.map((l) => l.startedAt ?? Infinity),
            );
            const lastReturn = Math.max(
              ...s.lanes.map((l) => l.endedAt ?? 0),
            );
            const sequentialMs =
              wallMs -
              Math.max(0, lastReturn - firstDispatch) +
              laneMs.reduce((a, b) => a + b, 0);
            opts.onComplete?.({
              summary: s.summary,
              tokens:
                s.leadTokens + s.lanes.reduce((a, l) => a + l.tokens, 0),
              cost: s.leadCost + s.lanes.reduce((a, l) => a + l.cost, 0),
              wallMs,
              sequentialMs,
              speedup: wallMs ? sequentialMs / wallMs : 1,
              lanes: s.lanes.map((l, i) => ({
                subtask: l.subtask,
                worker: l.worker,
                status: l.status,
                text: l.result,
                tokens: l.tokens,
                cost: l.cost,
                timeMs: laneMs[i] ?? 0,
              })),
            });
          }
        }
      } catch {
        /* aborted or hook error: lanes settle via stop() */
      }
    })();
  }, []);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    setState((prev) => ({
      ...prev,
      phase: "stopped",
      endedAt: Date.now(),
      announcement: "Run stopped.",
      lanes: prev.lanes.map((lane) =>
        lane.status === "returned" || lane.status === "gaveup"
          ? lane
          : { ...lane, status: "stopped", endedAt: lane.endedAt ?? Date.now() },
      ),
    }));
  }, []);

  return { state, now, start, stop };
}
