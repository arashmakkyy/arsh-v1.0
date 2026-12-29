import {
  leadUsage,
  samplePlan,
  sampleScripts,
  sampleSummary,
  type LaneScript,
} from "./sample-data";
import type {
  OrchestratorEvent,
  OrchestratorRunContext,
  OrchestratorSubtask,
} from "./types";

function sleep(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(new Error("aborted"));
    const id = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(id);
        reject(new Error("aborted"));
      },
      { once: true },
    );
  });
}

type Push = (event: OrchestratorEvent) => void;

async function runLane(
  subtask: OrchestratorSubtask,
  script: LaneScript,
  push: Push,
  signal: AbortSignal,
) {
  push({ type: "dispatch", subtaskId: subtask.id });
  await sleep(280, signal);
  for (const step of script.steps) {
    push({
      type: "tool",
      subtaskId: subtask.id,
      tool: step.tool,
      target: step.target,
    });
    const words = step.output.split(" ");
    const chunks = 4;
    for (let i = 0; i < chunks; i++) {
      await sleep(step.ms / chunks, signal);
      const slice = words.slice(
        Math.floor((words.length * i) / chunks),
        Math.floor((words.length * (i + 1)) / chunks),
      );
      if (slice.length)
        push({
          type: "output",
          subtaskId: subtask.id,
          delta: (i === 0 ? "" : " ") + slice.join(" "),
          newLine: i === 0,
        });
      push({
        type: "usage",
        subtaskId: subtask.id,
        tokens: Math.round(step.tokens / chunks),
        cost: step.cost / chunks,
      });
    }
    if (step.error) {
      push({
        type: "error",
        subtaskId: subtask.id,
        message: step.error,
        retryInMs: step.retryMs ?? 2000,
      });
      await sleep(step.retryMs ?? 2000, signal);
      push({ type: "retry", subtaskId: subtask.id });
    } else if (step.detail) {
      push({ type: "toolResult", subtaskId: subtask.id, detail: step.detail });
    }
  }
  push({ type: "result", subtaskId: subtask.id, text: script.result });
}

/**
 * The default run hook: plans four subtasks, dispatches them up to the live
 * concurrency limit, fails one fetch with a 503 and retries it after two
 * seconds, then streams the lead's summary.
 */
export async function* simulateOrchestration(
  context: OrchestratorRunContext,
): AsyncIterable<OrchestratorEvent> {
  const { signal } = context;
  const plan = context.plan.length ? context.plan : samplePlan;
  const queue: OrchestratorEvent[] = [];
  const wakeRef: { current: (() => void) | null } = { current: null };
  let finished = false;
  const push: Push = (event) => {
    queue.push(event);
    wakeRef.current?.();
    wakeRef.current = null;
  };

  const work = (async () => {
    try {
      for (const subtask of plan) {
        await sleep(290, signal);
        push({ type: "plan", subtask });
      }
      push({
        type: "usage",
        tokens: Math.round(leadUsage.tokens * 0.55),
        cost: leadUsage.cost * 0.55,
      });
      await sleep(180, signal);
      let index = 0;
      let active = 0;
      await new Promise<void>((resolve, reject) => {
        const pump = () => {
          while (
            active < Math.max(1, context.concurrency()) &&
            index < plan.length
          ) {
            const subtask = plan[index++];
            if (!subtask) break;
            active++;
            const script = sampleScripts[subtask.id] ?? {
              result: subtask.instruction ?? subtask.title,
              steps: [
                {
                  tool: "Write findings",
                  ms: 1600,
                  output: subtask.instruction ?? subtask.title,
                  tokens: 4000,
                  cost: 0.004,
                },
              ],
            };
            const stagger = (index - 1) * 70;
            sleep(stagger, signal)
              .then(() => runLane(subtask, script, push, signal))
              .then(() => {
                active--;
                if (index >= plan.length && active === 0) resolve();
                else pump();
              })
              .catch(reject);
          }
        };
        const timer = setInterval(pump, 160);
        signal.addEventListener("abort", () => clearInterval(timer), {
          once: true,
        });
        pump();
        const done = setInterval(() => {
          if (index >= plan.length && active === 0) {
            clearInterval(timer);
            clearInterval(done);
          }
        }, 200);
      });
      push({
        type: "usage",
        tokens: Math.round(leadUsage.tokens * 0.45),
        cost: leadUsage.cost * 0.45,
      });
      const parts = sampleSummary.split(/(?<=\s)/);
      for (let i = 0; i < parts.length; i += 3) {
        await sleep(52, signal);
        push({ type: "summary", delta: parts.slice(i, i + 3).join("") });
      }
      push({ type: "done" });
    } catch {
      /* aborted: the component settles the lanes */
    } finally {
      finished = true;
      wakeRef.current?.();
      wakeRef.current = null;
    }
  })();
  void work;

  while (!finished || queue.length) {
    if (!queue.length)
      await new Promise<void>((resolve) => {
        wakeRef.current = resolve;
      });
    while (queue.length) yield queue.shift()!;
  }
}
