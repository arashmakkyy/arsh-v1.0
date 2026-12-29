"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { HuggingFaceLogo, QwenLogo } from "../../lib/brand-icons";
import { createElement } from "react";
import type { LossSample, TrainingEvent, TrainingRunProps, TrainingStatus } from "./types";

export const TOTAL_STEPS = 1860;
const SECONDS_PER_STEP = 1120 / TOTAL_STEPS;
const STEPS_PER_SECOND = 104;

const TRAIN_POINTS: [number, number][] = [
  [0, 2.02], [60, 1.821], [192, 1.221], [363, 0.801], [620, 0.498],
  [876, 0.38], [940, 0.356], [1240, 0.315], [1550, 0.285], [1860, 0.262],
];
const VAL_POINTS: [number, number][] = [
  [0, 1.92], [60, 1.653], [192, 1.249], [363, 0.892], [620, 0.64],
  [876, 0.555], [940, 0.535], [1240, 0.505], [1550, 0.488], [1860, 0.474],
];

function interp(points: [number, number][], step: number) {
  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i]!;
    if (step <= x1) {
      const [x0, y0] = points[i - 1]!;
      const yPrev = points[Math.max(0, i - 2)]![1];
      const yNext = points[Math.min(points.length - 1, i + 1)]![1];
      const t = (step - x0) / Math.max(1, x1 - x0);
      const t2 = t * t;
      const t3 = t2 * t;
      return 0.5 * (2 * y0 + (-yPrev + y1) * t
        + (2 * yPrev - 5 * y0 + 4 * y1 - yNext) * t2
        + (-yPrev + 3 * y0 - 3 * y1 + yNext) * t3);
    }
  }
  return points[points.length - 1]![1];
}

/** Deterministic pseudo-noise so raw train loss wiggles the same every run. */
function noise(step: number) {
  const x = Math.sin(step * 127.1) * 43758.5453;
  return (x - Math.floor(x) - 0.5) * 0.055 * Math.exp(-step / 1400);
}

export function sampleLoss(upTo: number): LossSample[] {
  const out: LossSample[] = [];
  for (let s = 0; s <= upTo; s += 10) {
    out.push({
      step: s,
      train: Math.max(0.05, interp(TRAIN_POINTS, s) + noise(s)),
      val: interp(VAL_POINTS, s),
    });
  }
  if (upTo % 10 !== 0) {
    out.push({ step: upTo, train: interp(TRAIN_POINTS, upTo), val: interp(VAL_POINTS, upTo) });
  }
  return out;
}

const LR_POINTS: [number, number][] = [
  [0, 0], [50, 2], [363, 1.88], [620, 1.55], [786, 1.37],
  [876, 1.23], [940, 1.13], [1240, 0.85], [1550, 0.55], [1860, 0.25],
];

function learningRate(step: number) {
  return interp(LR_POINTS, step) * 1e-4;
}

const SCHEDULE: TrainingEvent[] = [
  { id: "start", kind: "start", label: "Training started on 8× H200", step: 0 },
  { id: "eval-310", kind: "eval", label: "Eval: 0.71 accuracy", step: 310 },
  { id: "ckpt-1", kind: "checkpoint", label: "Checkpoint saved · epoch 1", step: 620 },
  { id: "eval-930", kind: "eval", label: "Eval: 0.82 accuracy", step: 930 },
  { id: "ckpt-2", kind: "checkpoint", label: "Checkpoint saved · epoch 2", step: 1240 },
  { id: "eval-1550", kind: "eval", label: "Eval: 0.86 accuracy", step: 1550 },
  { id: "done", kind: "done", label: "Training complete · 0.86 accuracy", step: 1860 },
];

interface SimState {
  status: TrainingStatus;
  step: number;
  peak: number;
  extraEvents: TrainingEvent[];
  failedOnce: boolean;
  notice?: string;
}

const initial = (): SimState => ({ status: "queued", step: 0, peak: 0, extraEvents: [], failedOnce: false });

export function useTrainingRunSimulation(
  scenario: "healthy" | "oom" = "healthy",
  active = true,
): TrainingRunProps {
  const [state, setState] = useState<SimState>(initial);
  const queueAt = useRef<number | null>(null);
  const reduced = typeof window !== "undefined"
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => { setState(initial()); queueAt.current = null; }, [scenario]);

  useEffect(() => {
    if (!active || state.status === "paused" || state.status === "completed"
      || state.status === "failed" || state.status === "cancelled") return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      setState((s) => {
        if (s.status === "queued") {
          if (queueAt.current === null) queueAt.current = now;
          return now - queueAt.current > 1100 ? { ...s, status: "running" } : s;
        }
        if (s.status !== "running") return s;
        const step = Math.min(TOTAL_STEPS, s.step + dt * STEPS_PER_SECOND * (reduced ? 4 : 1));
        if (scenario === "oom" && !s.failedOnce && step >= 940) {
          return {
            ...s, status: "failed", step: 940, failedOnce: true,
            extraEvents: [...s.extraEvents,
              { id: "oom", kind: "error", label: "Out of memory · GPU 3", step: 940 }],
            notice: "CUDA out of memory on GPU 3 at step 940. Run failed at step 940. Simulated, nothing was sent.",
          };
        }
        if (step >= TOTAL_STEPS) return { ...s, status: "completed", step: TOTAL_STEPS };
        return { ...s, step, peak: Math.max(s.peak, step) };
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, state.status, scenario, reduced]);

  const step = Math.floor(state.step);
  const events = useMemo(() => {
    const base = state.status === "queued" ? [] : SCHEDULE.filter((e) => (e.step ?? 0) <= Math.max(step, state.peak)
      && !(state.status === "failed" && e.id === "done"));
return [...base, ...state.extraEvents];
  }, [step, state.peak, state.extraEvents, state.status]);

  const restart = useCallback(() => { queueAt.current = null; setState(initial()); }, []);

  return {
    status: state.status,
    name: "support-triage-v3",
    model: { name: "Qwen3.8 Max", mark: createElement(QwenLogo, { size: 18 }) },
    details: ["LoRA r16", "8× H200"],
    dataset: {
      name: "arshwork/support-tickets-oct", examples: 48210,
      mark: createElement("span", { className: "[filter:grayscale(1)_contrast(2.2)_invert(1)] dark:[filter:grayscale(1)_contrast(2.2)]" }, createElement(HuggingFaceLogo, { size: 14 })),
    },
    step,
    totalSteps: TOTAL_STEPS,
    epochs: 3,
    loss: step > 0 ? sampleLoss(step) : [],
    learningRate: learningRate(step),
    elapsed: Math.round(step * SECONDS_PER_STEP),
    eta: Math.round((TOTAL_STEPS - step) * SECONDS_PER_STEP),
    events,
    activity: state.status === "queued" ? "Waiting for 8× H200 · 2nd in queue" : undefined,
    error: state.status === "failed" ? "CUDA out of memory on GPU 3 at step 940" : undefined,
    metrics: state.status === "completed" ? [
      { label: "Validation loss", value: "0.474", hint: "from 1.92" },
      { label: "Eval accuracy", value: "0.86", hint: "from 0.58" },
      { label: "Train loss", value: "0.262", hint: "smoothed" },
      { label: "Cost", value: "$9.70", hint: "Sample" },
    ] : undefined,
    notice: state.notice,
    onPause: () => setState((s) => ({ ...s, status: "paused",
      notice: `Paused at step ${Math.floor(s.step)}. Simulated, nothing was sent.` })),
    onResume: () => setState((s) => ({ ...s, status: "running", notice: "Resumed. Simulated, nothing was sent." })),
    onCancel: () => setState((s) => ({ ...s, status: "cancelled",
      extraEvents: [...s.extraEvents, { id: `cancel-${Math.floor(s.step)}`, kind: "info",
        label: "Cancelled · last checkpoint kept", step: Math.floor(s.step) }],
      notice: "Run cancelled. Simulated, nothing was sent." })),
    onRetry: () => setState((s) => ({ ...s, status: "running", step: 620,
      extraEvents: [...s.extraEvents, { id: "resumed", kind: "checkpoint",
        label: "Resumed from checkpoint · epoch 1", step: 620 }],
      notice: "Retrying from step 620. Simulated, nothing was sent." })),
    onRestart: restart,
    onDeploy: (signal) => new Promise((resolve, reject) => {
      const t = setTimeout(() => resolve({
        endpoint: "ft:qwen3.8-max:arshwork:support-triage-v3",
      }), 1800);
      signal.addEventListener("abort", () => { clearTimeout(t); reject(new Error("Aborted")); });
    }),
  };
}
