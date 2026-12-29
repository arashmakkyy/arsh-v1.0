import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  AgentRunState,
  AgentStep,
  ProposedChange,
  RunScript,
  ScriptStep,
} from "./types";

interface SimState {
  phase: "idle" | "working" | "waiting" | "done" | "stopped";
  queue: ScriptStep[];
  index: number;
  stepElapsed: number;
  elapsed: number;
  finished: AgentStep[];
  revised: boolean;
  announcement: string;
}

const initial = (script: RunScript): SimState => ({
  phase: "idle",
  queue: script.steps,
  index: 0,
  stepElapsed: 0,
  elapsed: 0,
  finished: [],
  revised: false,
  announcement: "",
});

const prepareMs = (step: ScriptStep) => Math.min(700, Math.max(200, step.durationMs - 100));

export function useSimulatedRun(
  script: RunScript,
  options?: { running?: boolean },
): {
  state: AgentRunState;
  announcement: string;
  start: () => void;
  restart: () => void;
  approve: (change: ProposedChange) => void;
  reject: (change: ProposedChange, reason: string) => void;
} {
  const [sim, setSim] = useState<SimState>(() => initial(script));
  const simRef = useRef(sim);
  simRef.current = sim;
  const running = options?.running ?? true;

  const start = useCallback(() => {
    setSim((s) =>
      s.phase === "idle"
        ? { ...s, phase: "working", announcement: s.queue[0] ? labelOf(s.queue[0]) : "" }
        : s,
    );
  }, []);

  const restart = useCallback(() => {
    setSim({ ...initial(script), phase: "working" });
  }, [script]);

  const approve = useCallback((change: ProposedChange) => {
    setSim((s) => {
      if (s.phase !== "waiting") return s;
      const step = s.queue[s.index];
      if (!step || step.change?.id !== change.id) return s;
      const rest = Math.max(0, step.durationMs - prepareMs(step));
      return {
        ...s,
        phase: "working",
        index: s.index + 1,
        stepElapsed: 0,
        elapsed: s.elapsed + rest,
        finished: [...s.finished, finishStep(step, "done")],
        announcement: s.queue[s.index + 1] ? labelOf(s.queue[s.index + 1]!) : "",
      };
    });
  }, []);

  const reject = useCallback(
    (change: ProposedChange, reason: string) => {
      setSim((s) => {
        if (s.phase !== "waiting") return s;
        const step = s.queue[s.index];
        if (!step || step.change?.id !== change.id) return s;
        const sentBack = finishStep(step, "sent-back", reason);
        if (s.revised || !script.revise) {
          return {
            ...s,
            phase: "stopped",
            finished: [...s.finished, sentBack],
            announcement: "stopped",
          };
        }
        const reviseSteps = script.revise.steps.map((rs) =>
          rs.id === "revise" ? { ...rs, text: `“${reason}” ${rs.text ?? ""}` } : rs,
        );
        return {
          ...s,
          phase: "working",
          revised: true,
          queue: reviseSteps,
          index: 0,
          stepElapsed: 0,
          finished: [...s.finished, sentBack],
          announcement: reviseSteps[0] ? labelOf(reviseSteps[0]) : "",
        };
      });
    },
    [script],
  );

  useEffect(() => {
    if (!running || sim.phase !== "working") return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const tick = (now: number) => {
      const dt = Math.min(250, now - last);
      last = now;
      acc += dt;
      if (acc >= 40 && !document.hidden) {
        const stepMs = acc;
        acc = 0;
        setSim((s) => advance(s, stepMs));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, sim.phase]);

  const state = useMemo<AgentRunState>(() => {
    const steps = [...sim.finished];
    if (sim.phase === "working" || sim.phase === "waiting") {
      const cur = sim.queue[sim.index];
      if (cur) steps.push(currentStep(cur, sim));
    }
    return {
      status: sim.phase,
      elapsedMs: sim.elapsed + (sim.phase === "working" ? sim.stepElapsed : 0),
      steps,
      result:
        sim.phase === "done"
          ? sim.revised && script.revise
            ? script.revise.result
            : script.result
          : undefined,
    };
  }, [sim, script]);

  return { state, announcement: sim.announcement, start, restart, approve, reject };
}

function labelOf(step: ScriptStep): string {
  return step.target ? `${step.verb} ${step.target}` : step.verb;
}

function finishStep(
  step: ScriptStep,
  status: "done" | "sent-back",
  note?: string,
): AgentStep {
  return { ...step, status, note, progress: undefined };
}

function currentStep(step: ScriptStep, sim: SimState): AgentStep {
  const progress = step.progress
    ? {
        total: step.progress.total,
        value: Math.min(
          step.progress.total,
          Math.floor((sim.stepElapsed / step.durationMs) * step.progress.total),
        ),
      }
    : undefined;
  return {
    ...step,
    status: sim.phase === "waiting" ? "waiting" : "running",
    progress,
  };
}

function advance(s: SimState, dt: number): SimState {
  if (s.phase !== "working") return s;
  const step = s.queue[s.index];
  if (!step) return { ...s, phase: "done", announcement: "done" };
  const limit = step.change ? prepareMs(step) : step.durationMs;
  const stepElapsed = s.stepElapsed + dt;
  if (stepElapsed < limit) return { ...s, stepElapsed };
  const overflow = stepElapsed - limit;
  if (step.change) {
    return {
      ...s,
      phase: "waiting",
      stepElapsed: 0,
      elapsed: s.elapsed + limit,
      announcement: "waiting",
    };
  }
  const next = s.queue[s.index + 1];
  const base: SimState = {
    ...s,
    index: s.index + 1,
    stepElapsed: 0,
    elapsed: s.elapsed + step.durationMs,
    finished: [...s.finished, finishStep(step, "done")],
    announcement: next ? labelOf(next) : "done",
    phase: next ? "working" : "done",
  };
  return overflow > 0 && next ? advance(base, overflow) : base;
}
