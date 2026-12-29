import type { AgentTask, TaskStep } from "./types";

type Patch = Partial<AgentTask>;
export interface Stage {
  delay: number;
  patch: Patch;
}

const done = (text: string, seconds: number): TaskStep => ({ text, state: "done", seconds });
const active = (text: string): TaskStep => ({ text, state: "active" });

/** The opening demo run: a few seconds from reading the test to ready. */
export function openingScript(task: AgentTask): Stage[] {
  const head = (task.steps ?? []).slice(0, 4);
  return [
    {
      delay: 1200,
      patch: {
        step: "Replacing the fixed timeout with a polled assertion",
        steps: [
          ...head,
          done("Read src/checkout/payment.test.ts", 1),
          active("Replaced the fixed timeout with a polled assertion"),
        ],
      },
    },
    {
      delay: 1200,
      patch: {
        step: "Running tests 20 times in a row",
        steps: [
          ...head,
          done("Read src/checkout/payment.test.ts", 1),
          done("Replaced the fixed timeout with a polled assertion", 2),
          active("Ran the checkout tests 20 times, all passed"),
        ],
      },
    },
    {
      delay: 1200,
      patch: {
        step: "Running lint and typecheck",
        steps: [
          ...head,
          done("Read src/checkout/payment.test.ts", 1),
          done("Replaced the fixed timeout with a polled assertion", 2),
          done("Ran the checkout tests 20 times, all passed", 1),
          active("Ran pnpm lint and typecheck"),
        ],
      },
    },
    {
      delay: 1200,
      patch: {
        status: "ready",
        step: undefined,
        checks: "passed",
        finishedAt: task.startedAt + 117_000,
        steps: [
          ...head,
          done("Read src/checkout/payment.test.ts", 1),
          done("Replaced the fixed timeout with a polled assertion", 2),
          done("Ran the checkout tests 20 times, all passed", 1),
          done("Ran pnpm lint and typecheck", 2),
        ],
        files: [
          { path: "src/checkout/payment.test.ts", added: 14, removed: 9, state: "modified" },
          { path: "src/test/wait-for.ts", added: 19, removed: 0, state: "added" },
          { path: "vitest.config.ts", added: 1, removed: 1, state: "modified" },
        ],
      },
    },
  ];
}

/** A fresh or retried demo run: queued, setting up, running, ready. */
export function runScript(task: AgentTask): Stage[] {
  const base = task.baseBranch ?? "main";
  const clone = done(`Cloned ${task.repo} at ${base}`, 1);
  const install = done("Installed dependencies with pnpm", 2);
  const reading = done("Read the repository layout", 3);
  const planning = done("Planned the change", 2);
  const making = done("Made the change", 4);
  const testing = done("Ran pnpm test, all passed", 3);
  return [
    {
      delay: 900,
      patch: {
        status: "setting-up",
        step: "Setting up environment",
        steps: [active(`Cloned ${task.repo} at ${base}`)],
      },
    },
    {
      delay: 900,
      patch: {
        status: "running",
        step: "Reading the repository layout",
        steps: [clone, install, active("Read the repository layout")],
      },
    },
    {
      delay: 1400,
      patch: { step: "Planning the change", steps: [clone, install, reading, active("Planned the change")] },
    },
    {
      delay: 1600,
      patch: { step: "Making the change", steps: [clone, install, reading, planning, active("Made the change")] },
    },
    {
      delay: 1600,
      patch: {
        step: "Running tests",
        steps: [clone, install, reading, planning, making, active("Ran pnpm test, all passed")],
      },
    },
    {
      delay: 1400,
      patch: {
        step: "Running lint and typecheck",
        steps: [clone, install, reading, planning, making, testing, active("Ran pnpm lint and typecheck")],
      },
    },
    {
      delay: 1200,
      patch: {
        status: "ready",
        step: undefined,
        checks: "passed",
        steps: [
          clone,
          install,
          reading,
          planning,
          making,
          testing,
          done("Ran pnpm lint and typecheck", 2),
        ],
        files: [
          { path: "src/index.ts", added: 24, removed: 3, state: "modified" },
          { path: "src/index.test.ts", added: 18, removed: 0, state: "added" },
        ],
      },
    },
  ];
}

