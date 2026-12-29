import type { OrchestratorSubtask, OrchestratorWorker } from "./types";
import type { Lane, OrchestratorState } from "./use-orchestrator";

export function deriveRun(
  state: OrchestratorState,
  plan: OrchestratorSubtask[],
  workers: OrchestratorWorker[],
  concurrency: number,
  now: number,
) {
  const idleLanes: Lane[] = plan.map((subtask, i) => ({
        subtask,
        worker:
          workers.find((w) => w.id === subtask.workerId) ??
          workers[i % workers.length] ?? { id: "worker", name: "Worker" },
        status: "planned" as const,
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
  const baseLanes = state.lanes.length ? state.lanes : idleLanes;
  const active = baseLanes.filter((l) =>
    ["starting", "tool", "failed"].includes(l.status),
  ).length;
  let queueCount = 0;
  const lanes = baseLanes.map((lane) => {
    if (
      lane.status === "planned" &&
      (state.phase === "running" || state.phase === "planning") &&
      active >= concurrency
    ) {
      queueCount++;
      return { ...lane, status: "queued" as const, queueIndex: queueCount - 1 };
    }
    return { ...lane, queueIndex: 0 };
  });
  const queued = lanes.filter((l) => l.status === "queued").length;
  const returned = lanes.filter((l) => l.status === "returned").length;
  const running =
    state.phase === "planning" ||
    state.phase === "running" ||
    state.phase === "merging";
  const wallMs =
    state.startedAt === null
      ? 0
      : (state.endedAt ?? now) - state.startedAt;
  const laneMs = lanes.map((l) =>
    l.startedAt && l.endedAt ? l.endedAt - l.startedAt : 0,
  );
  const firstDispatch = Math.min(...lanes.map((l) => l.startedAt ?? Infinity));
  const lastReturn = Math.max(...lanes.map((l) => l.endedAt ?? 0));
  const sequentialMs =
    wallMs -
    Math.max(0, lastReturn - firstDispatch) +
    laneMs.reduce((a, b) => a + b, 0);
  const totalTokens =
    state.leadTokens + lanes.reduce((a, l) => a + l.tokens, 0);
  const totalCost = state.leadCost + lanes.reduce((a, l) => a + l.cost, 0);
  const planShown = state.plan.length ? state.plan : plan;
  const summaryLines = state.summary.split("\n");
  const summaryPara = summaryLines.filter((l) => !l.startsWith("- ")).join(" ");
  const summaryBullets = summaryLines
    .filter((l) => l.startsWith("- "))
    .map((l) => l.slice(2));

  return {
    lanes,
    active,
    queued,
    returned,
    running,
    wallMs,
    sequentialMs,
    totalTokens,
    totalCost,
    planShown,
    summaryPara,
    summaryBullets,
  };
}
