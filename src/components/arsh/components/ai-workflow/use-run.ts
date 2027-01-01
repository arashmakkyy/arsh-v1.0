import { useCallback, useEffect, useRef, useState } from "react";
import type { StepStatus, WorkflowOutput, WorkflowRunResult, WorkflowStep } from "./types";

export type RunPhase = "idle" | "running" | "passed" | "failed" | "stopped";

interface RunOptions {
  steps: WorkflowStep[];
  selectedPath: string | null;
  onRunStep?: (
    step: WorkflowStep,
    context: { signal: AbortSignal; previous: Record<string, WorkflowOutput>; attempt: number },
  ) => Promise<WorkflowOutput | void>;
  onRunComplete?: (result: WorkflowRunResult) => void;
  reduced: boolean;
  announce: (message: string) => void;
  labels: { failedAt: (t: string) => string };
}

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => { clearTimeout(timer); reject(new Error("aborted")); }, { once: true });
  });

export function useWorkflowRun({ steps, selectedPath, onRunStep, onRunComplete, reduced, announce, labels }: RunOptions) {
  const [statuses, setStatuses] = useState<Record<string, StepStatus>>({});
  const [phase, setPhase] = useState<RunPhase>("idle");
  const [totalMs, setTotalMs] = useState(0);
  const [connector, setConnector] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const attemptRef = useRef(0);
  const stepsRef = useRef(steps);
  stepsRef.current = steps;

  const stop = useCallback(() => {
    abortRef.current?.abort();
    setConnector(null);
    setPhase((p) => (p === "running" ? "stopped" : p));
    setStatuses((s) => {
      const next = { ...s };
      for (const [id, st] of Object.entries(next)) if (st.state === "running") next[id] = { state: "idle" };
      return next;
    });
  }, []);

  useEffect(() => () => abortRef.current?.abort(), []);

  const run = useCallback(async (fromStepId?: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const { signal } = controller;
    attemptRef.current += 1;
    const attempt = attemptRef.current;
    const all = stepsRef.current;
    const branch = all.find((s) => s.kind === "branch");
    const chosenId = selectedPath ?? branch?.paths?.[0]?.id ?? null;
    const sequence: WorkflowStep[] = [];
    for (const step of all) {
      sequence.push(step);
      if (step.kind === "branch") {
        const path = step.paths?.find((p) => p.id === chosenId) ?? step.paths?.[0];
        if (path) sequence.push(...path.steps);
      }
    }
    const startIndex = fromStepId ? Math.max(0, sequence.findIndex((s) => s.id === fromStepId)) : 0;
    if (!fromStepId) setStatuses({});
    setPhase("running");
    announce("Test run started");
    const outputs: Record<string, WorkflowOutput> = {};
    let current: WorkflowStep | undefined;
    let elapsed = 0;
    try {
      for (let i = startIndex; i < sequence.length; i += 1) {
        const step = sequence[i];
        if (!step) continue;
        if (i > startIndex && !reduced) {
          setConnector(step.id);
          await sleep(240, signal);
          setConnector(null);
        }
        current = step;
        setStatuses((s) => ({ ...s, [step.id]: { state: "running" } }));
        const started = performance.now();
        let output: WorkflowOutput | undefined;
        if (onRunStep) {
          output = (await onRunStep(step, { signal, previous: outputs, attempt })) ?? step.output;
        } else {
          await sleep(step.durationMs ?? 600, signal);
          if (step.error) throw new Error(step.error);
          output = step.output;
        }
        const duration = onRunStep ? performance.now() - started : step.durationMs ?? 600;
        elapsed += duration;
        if (output) outputs[step.id] = output;
        setStatuses((s) => ({ ...s, [step.id]: { state: "done", durationMs: duration, output } }));
        announce(`${step.title} done`);
        if (step.kind === "branch" && output?.type === "route") {
          // Route output is informational; the visible path was already sequenced.
        }
      }
      // Mark untaken path steps skipped.
      if (branch?.paths) {
        setStatuses((s) => {
          const next = { ...s };
          for (const path of branch.paths ?? []) {
            if (path.id !== chosenId) for (const st of path.steps) next[st.id] = { state: "skipped" };
          }
          return next;
        });
      }
      setTotalMs(elapsed);
      setPhase("passed");
      announce(onRunStep ? "Test run passed" : "Test run passed. Simulated, nothing was sent");
      onRunComplete?.({ status: "passed", durationMs: elapsed, outputs });
    } catch (err) {
      setConnector(null);
      if (signal.aborted) return;
      const message = err instanceof Error ? err.message : String(err);
      const failed = current ?? sequence[startIndex];
      if (failed) {
        setStatuses((s) => ({ ...s, [failed.id]: { state: "failed", error: message } }));
        announce(`${failed.title} failed. ${message}`);
        setPhase("failed");
        onRunComplete?.({ status: "failed", durationMs: elapsed, outputs, failedStepId: failed.id });
      }
    }
  }, [announce, labels, onRunComplete, onRunStep, reduced, selectedPath]);

  return { statuses, phase, totalMs, connector, run, stop, setStatuses, setPhase };
}
