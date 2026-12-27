import {
  createRunState,
  patchResult,
  type RunState,
  type SimulationScenario,
  type StepResult,
} from "./simulation-shared";
import type { AgentStatusLabels } from "./types";

const TICK_MS = 60;
const STOPPABLE = new Set(["working", "paused", "needs-input"]);

export interface RunEngine {
  load: (scenario: SimulationScenario, delay: number) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  approve: () => void;
  deny: () => void;
  retry: () => void;
  note: (notice: string) => void;
  dispose: () => void;
}

/**
 * Time-driven run engine. Elapsed time excludes paused and failed spans, ticks
 * at 60 ms, counts progress from the step duration, and honors approval steps
 * and one-shot failures. It mirrors the behavior of a live agent run.
 */
export function createRunEngine(
  initialScenario: SimulationScenario,
  publish: (state: RunState) => void,
  getLabels: () => AgentStatusLabels,
): RunEngine {
  let state = createRunState(initialScenario);
  let ticker: number | null = null;
  let loadTimer: number | null = null;
  let anchor = 0;
  let accumulated = 0;
  const failedOnce = new Set<string>();
  const approved = new Set<string>();
  let denied = false;

  function stopTicker() {
    if (ticker !== null) {
      window.clearInterval(ticker);
      ticker = null;
    }
  }

  function emit(patch: Partial<RunState>) {
    state = { ...state, notice: undefined, ...patch };
    stopTicker();
    if (state.status === "working") {
      ticker = window.setInterval(tick, TICK_MS);
    }
    publish(state);
  }

  function patch(index: number, next: Partial<StepResult>) {
    return patchResult(state.results, index, next);
  }

  function announce(notice: string) {
    state = { ...state, notice };
    publish(state);
  }

  function startStep(index: number, at: number) {
    const step = state.scenario.steps[index];
    if (!step) {
      emit({
        status: "done",
        index,
        endedAt: at,
        detail: denied
          ? (state.scenario.deniedDetail ?? state.scenario.detail)
          : state.scenario.detail,
      });
      return;
    }
    if (step.approval && !approved.has(step.id)) {
      emit({
        status: "needs-input",
        index,
        progress: 0,
        results: patch(index, {
          status: "waiting",
          label: step.approval.waiting,
          startedAt: at,
        }),
      });
      return;
    }
    accumulated = 0;
    anchor = at;
    emit({
      status: "working",
      index,
      progress: step.count ? 1 : 0,
      results: patch(index, { status: "active", label: step.active, startedAt: at }),
    });
  }

  function tick() {
    if (state.status !== "working") return;
    const step = state.scenario.steps[state.index];
    if (!step) return;
    const now = Date.now();
    const elapsed = accumulated + now - anchor;
    if (step.failOnce && !failedOnce.has(step.id) && elapsed >= step.failOnce.at * step.ms) {
      failedOnce.add(step.id);
      accumulated = elapsed;
      const previous = state.results[state.index];
      emit({
        status: "failed",
        results: patch(state.index, {
          status: "failed",
          label: step.failOnce.step,
          startedAt: previous?.startedAt,
        }),
      });
      return;
    }
    if (elapsed >= step.ms) {
      state = {
        ...state,
        results: patch(state.index, {
          status: "done",
          label: step.done,
          durationMs: Math.round(elapsed),
        }),
        index: state.index + 1,
      };
      startStep(state.index, now);
      return;
    }
    if (step.count) {
      const value = Math.min(step.count, Math.floor((elapsed / step.ms) * step.count) + 1);
      if (value !== state.progress) emit({ progress: value });
    }
  }

  return {
    load(scenario, delay) {
      if (loadTimer !== null) window.clearTimeout(loadTimer);
      stopTicker();
      failedOnce.clear();
      approved.clear();
      denied = false;
      accumulated = 0;
      anchor = 0;
      state = createRunState(scenario);
      emit({});
      loadTimer = window.setTimeout(() => {
        loadTimer = null;
        emit({ startedAt: Date.now() });
        startStep(0, Date.now());
      }, Math.max(0, delay));
    },
    pause() {
      if (state.status !== "working") return;
      accumulated += Date.now() - anchor;
      emit({ status: "paused", notice: getLabels().pausedNotice });
    },
    resume() {
      if (state.status !== "paused") return;
      anchor = Date.now();
      emit({ status: "working", notice: getLabels().resumedNotice });
    },
    stop() {
      if (!STOPPABLE.has(state.status)) return;
      const previous = state.results[state.index];
      emit({
        status: "stopped",
        endedAt: Date.now(),
        results: patch(state.index, {
          status: "skipped",
          label: getLabels().stoppedStep,
          startedAt: previous?.startedAt,
        }),
        notice: getLabels().stoppedNotice,
      });
    },
    approve() {
      if (state.status !== "needs-input") return;
      const step = state.scenario.steps[state.index];
      if (!step) return;
      approved.add(step.id);
      startStep(state.index, Date.now());
      announce(getLabels().approvedNotice);
    },
    deny() {
      if (state.status !== "needs-input") return;
      const step = state.scenario.steps[state.index];
      if (!step?.approval) return;
      denied = true;
      state = {
        ...state,
        results: patch(state.index, {
          status: "skipped",
          label: step.approval.denied,
          durationMs: 0,
        }),
        index: state.index + 1,
      };
      startStep(state.index, Date.now());
      announce(getLabels().deniedNotice);
    },
    retry() {
      if (state.status !== "failed") return;
      const step = state.scenario.steps[state.index];
      if (!step) return;
      anchor = Date.now();
      const previous = state.results[state.index];
      emit({
        status: "working",
        results: patch(state.index, {
          status: "active",
          label: step.active,
          startedAt: previous?.startedAt,
        }),
        notice: getLabels().retryNotice,
      });
    },
    note(notice) {
      announce(notice);
    },
    dispose() {
      stopTicker();
      if (loadTimer !== null) {
        window.clearTimeout(loadTimer);
        loadTimer = null;
      }
    },
  };
}
