import { useCallback, useEffect, useRef, useState } from "react";
import type {
  GenerationFrame,
  GenerationSampleRun,
  GenerationStatus,
} from "./types";

export const generationSampleRuns: GenerationSampleRun[] = [
  {
    model: { name: "Claude Sonnet 5.5", provider: "anthropic", id: "claude-sonnet-5-5" },
    pricing: { input: 3, cachedInput: 0.3, output: 15 },
    inputTokens: 2400, cachedTokens: 1400, outputTokens: 284,
    ttftMs: 420, durationMs: 3647,
  },
  {
    model: { name: "GPT-6.1 Sol", provider: "openai", id: "gpt-6-1-sol" },
    pricing: { input: 2.5, cachedInput: 0.25, output: 12 },
    inputTokens: 3948, cachedTokens: 2560, outputTokens: 318,
    reasoningTokens: 224, ttftMs: 690, durationMs: 3600,
  },
  {
    model: { name: "Gemini 3.8 Flash", provider: "google", id: "gemini-3-8-flash" },
    pricing: { input: 0.3, cachedInput: 0.03, output: 2.5 },
    inputTokens: 8416, cachedTokens: 6144, outputTokens: 642,
    ttftMs: 260, durationMs: 2940,
  },
  {
    model: { name: "Mistral Large 4", provider: "mistral", id: "mistral-large-4" },
    pricing: { input: 2, cachedInput: 0.2, output: 6 },
    inputTokens: 4120, cachedTokens: 0, outputTokens: 356,
    ttftMs: 380, durationMs: 3350, failAtTokens: 131,
    error: "Mistral returned 529 overloaded after 131 tokens.",
  },
];

interface SimState {
  index: number;
  phase: "waiting" | "streaming" | "done" | "error" | "hold";
  t: number;
  failedOnce: boolean;
  startedAt: number;
}

export function useGenerationSimulation({
  runs = generationSampleRuns,
  active = true,
  hold = false,
  loop = true,
}: {
  runs?: GenerationSampleRun[];
  active?: boolean;
  hold?: boolean;
  loop?: boolean;
} = {}) {
  const [state, setState] = useState<SimState>(() => ({
    index: 0, phase: "waiting", t: 0, failedOnce: false, startedAt: Date.now(),
  }));
  const stateRef = useRef(state);
  stateRef.current = state;

  const next = useCallback(() => {
    setState((s) => {
      const index = s.index + 1;
      if (index >= runs.length && !loop) return s;
      return {
        index: index % runs.length, phase: "waiting", t: 0,
        failedOnce: false, startedAt: Date.now(),
      };
    });
  }, [runs.length, loop]);

  const retry = useCallback(() => {
    setState((s) => ({ ...s, phase: "waiting", t: 0, startedAt: Date.now() }));
  }, []);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => {
      setState((s) => {
        const run = runs[s.index % runs.length];
        if (!run) return s;
        const t = s.t + 40;
        if (s.phase === "waiting") {
          return t >= run.ttftMs
            ? { ...s, phase: "streaming", t }
            : { ...s, t };
        }
        if (s.phase === "streaming") {
          const gen = Math.max(1, run.durationMs - run.ttftMs);
          const frac = Math.min(1, (t - run.ttftMs) / gen);
          const out = Math.floor(run.outputTokens * frac);
          if (
            run.failAtTokens != null && !s.failedOnce &&
            out >= run.failAtTokens
          ) {
            return { ...s, phase: "error", t, failedOnce: true };
          }
          return t >= run.durationMs
            ? { ...s, phase: "done", t: run.durationMs }
            : { ...s, t };
        }
        if (s.phase === "error") {
          // Auto-retry the failed sample after a beat, like the preview.
          const failAt =
            run.ttftMs +
            ((run.failAtTokens ?? 0) / Math.max(1, run.outputTokens)) *
              Math.max(1, run.durationMs - run.ttftMs);
          return t >= failAt + 2600
            ? { ...s, phase: "waiting", t: 0, startedAt: Date.now() }
            : { ...s, t };
        }
        // done: hold, cueing the breakdown open, then advance.
        if (hold) return s;
        if (t >= run.durationMs + 3400) {
          const index = s.index + 1;
          if (index >= runs.length && !loop) return { ...s, phase: "hold" };
          return {
            index: index % runs.length, phase: "waiting", t: 0,
            failedOnce: false, startedAt: Date.now(),
          };
        }
        return { ...s, t };
      });
    }, 40);
    return () => clearInterval(id);
  }, [active, hold, loop, runs]);

  const run = runs[state.index % runs.length] ?? generationSampleRuns[0]!;
  const gen = Math.max(1, run.durationMs - run.ttftMs);
  const frac =
    state.phase === "waiting" ? 0
    : state.phase === "done" || state.phase === "hold" ? 1
    : Math.min(1, Math.max(0, (state.t - run.ttftMs) / gen));
  // Chunked arrival: quantize to chunks of 4+ tokens with a gentle waver.
  const raw = run.outputTokens * frac;
  const waver = 1 + 0.03 * Math.sin(state.t / 310);
  const chunked = Math.min(
    run.outputTokens,
    Math.floor((raw * waver) / 4) * 4,
  );
  const output =
    state.phase === "error"
      ? (run.failAtTokens ?? chunked)
      : state.phase === "done" || state.phase === "hold"
        ? run.outputTokens
        : chunked;
  const failT =
    run.ttftMs +
    ((run.failAtTokens ?? run.outputTokens) / Math.max(1, run.outputTokens)) *
      gen;
  const status: GenerationStatus =
    state.phase === "hold" ? "done" : state.phase;
  const frame: GenerationFrame = {
    model: run.model,
    pricing: run.pricing,
    status,
    startedAt: state.startedAt,
    error: state.phase === "error" ? run.error : undefined,
    usage: {
      inputTokens: run.inputTokens,
      cachedTokens: run.cachedTokens,
      outputTokens: output,
      reasoningTokens:
        run.reasoningTokens != null
          ? Math.round(run.reasoningTokens * frac)
          : undefined,
      ttftMs: state.phase === "waiting" ? undefined : run.ttftMs,
      durationMs:
        state.phase === "done" || state.phase === "hold"
          ? run.durationMs
          : state.phase === "error"
            ? Math.round(failT)
            : undefined,
      // Virtual-time speed: interval drift under load must not sag it.
      tokensPerSecond:
        state.phase === "streaming" && state.t > run.ttftMs && output > 0
          ? output / ((state.t - run.ttftMs) / 1000)
          : state.phase === "error" && output > 0
            ? output / ((failT - run.ttftMs) / 1000)
            : undefined,
    },
  };
  const cueOpen =
    state.phase === "done" && state.t >= run.durationMs + 700;
  return { frame, cueOpen, retry, next };
}
