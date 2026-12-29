import type { AgentModel, AgentTask, Repository } from "./types";

export const sampleRepositories: Repository[] = [
  { name: "arsh-ui/web", branches: ["main", "release/2026-10", "next"], defaultBranch: "main" },
  { name: "arsh-ui/api", branches: ["main", "release/2026-10"], defaultBranch: "main" },
  { name: "arsh-ui/billing", branches: ["main", "next"], defaultBranch: "main" },
  { name: "arsh-ui/docs", branches: ["main", "next"], defaultBranch: "main" },
];

export const sampleModels: AgentModel[] = [
  { id: "claude-opus-5-5", name: "Claude Opus 5.5", short: "Opus 5.5", provider: "anthropic" },
  { id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5", short: "Sonnet 5.5", provider: "anthropic" },
  { id: "claude-fable-5-1", name: "Claude Fable 5.1", short: "Fable 5.1", provider: "anthropic" },
  { id: "gpt-6-1-sol", name: "GPT-6.1 Sol", short: "GPT-6.1 Sol", provider: "openai" },
  { id: "gemini-4-argon", name: "Gemini 4 Argon", short: "Gemini 4 Argon", provider: "google" },
];

const done = (text: string, seconds: number) => ({ text, state: "done" as const, seconds });

/** The five demo tasks, timed relative to mount so the first one is live. */
export function sampleTasks(now: number): AgentTask[] {
  const at = (secondsAgo: number) => now - secondsAgo * 1000;
  return [
    {
      id: "task-flaky-checkout",
      title: "Fix the flaky checkout test in CI",
      repo: "arsh-ui/web",
      branch: "fix/flaky-checkout-test",
      baseBranch: "main",
      model: "claude-opus-5-5",
      status: "running",
      startedAt: at(112),
      step: "Reading src/checkout/payment.test.ts",
      steps: [
        done("Cloned arsh-ui/web at main", 4),
        done("Installed dependencies with pnpm", 38),
        done("Searched for waitForPayment", 2),
        done("Read src/checkout/payment.ts", 6),
        { text: "Read src/checkout/payment.test.ts", state: "active" },
      ],
    },
    {
      id: "task-rate-limit",
      title: "Add rate limiting to the public API",
      repo: "arsh-ui/api",
      branch: "feat/api-rate-limit",
      baseBranch: "main",
      model: "claude-sonnet-5-5",
      status: "ready",
      startedAt: at(400),
      finishedAt: at(0),
      checks: "passed",
      steps: [
        done("Cloned arsh-ui/api at main", 3),
        done("Installed dependencies with pnpm", 41),
        done("Read src/server.ts and src/middleware", 9),
        done("Added a sliding window limiter keyed by API key", 132),
        done("Wrote 12 tests for limits and headers", 96),
        done("Ran pnpm test, 148 passed", 64),
        done("Ran pnpm lint and typecheck", 55),
      ],
      files: [
        { path: "src/middleware/rate-limit.ts", added: 68, removed: 0, state: "added" },
        { path: "src/middleware/rate-limit.test.ts", added: 31, removed: 0, state: "added" },
        { path: "src/server.ts", added: 6, removed: 2, state: "modified" },
        { path: "src/config/limits.ts", added: 11, removed: 0, state: "added" },
        { path: "src/routes/public/index.ts", added: 4, removed: 9, state: "modified" },
        { path: "src/lib/redis.ts", added: 3, removed: 7, state: "modified" },
        { path: "docs/api/rate-limits.md", added: 2, removed: 0, state: "added" },
      ],
    },
    {
      id: "task-zod-v4",
      title: "Upgrade zod to v4 and fix the schema types",
      repo: "arsh-ui/web",
      branch: "chore/zod-v4",
      baseBranch: "main",
      model: "gpt-6-1-sol",
      status: "ready",
      startedAt: at(860),
      finishedAt: at(0),
      checks: "passed",
      pullRequest: { number: 479, state: "open" },
      steps: [
        done("Cloned arsh-ui/web at main", 4),
        done("Installed dependencies with pnpm", 39),
        done("Bumped zod from 3.25 to 4.1", 12),
        done("Fixed 31 type errors across 19 schemas", 488),
        done("Ran pnpm test, 412 passed", 211),
        done("Ran pnpm typecheck", 106),
      ],
      files: [
        { path: "package.json", added: 1, removed: 1, state: "modified" },
        { path: "pnpm-lock.yaml", added: 18, removed: 22, state: "modified" },
        { path: "src/schemas/checkout.ts", added: 46, removed: 51, state: "modified" },
        { path: "src/schemas/account.ts", added: 38, removed: 40, state: "modified" },
        { path: "src/schemas/invoice.ts", added: 29, removed: 33, state: "modified" },
        { path: "src/lib/forms/resolver.ts", added: 22, removed: 17, state: "modified" },
        { path: "src/schemas/errors.ts", added: 64, removed: 0, state: "added" },
        { path: "src/schemas/legacy-messages.ts", added: 0, removed: 58, state: "deleted" },
      ],
    },
    {
      id: "task-webhook-backoff",
      title: "Retry failed webhook deliveries with backoff",
      repo: "arsh-ui/billing",
      branch: "feat/webhook-backoff",
      baseBranch: "main",
      model: "gemini-4-argon",
      status: "failed",
      startedAt: at(410),
      finishedAt: at(0),
      error: "2 of 148 tests failed in packages/webhooks",
      steps: [
        done("Cloned arsh-ui/billing at main", 3),
        done("Installed dependencies with pnpm", 44),
        done("Added exponential backoff to the delivery queue", 174),
        {
          text: "Ran pnpm test",
          state: "failed",
          seconds: 188,
          detail: "sender.test.ts: retries a 503 within 30 seconds timed out after 5000 ms",
        },
      ],
      files: [
        { path: "packages/webhooks/src/sender.ts", added: 52, removed: 14, state: "modified" },
        { path: "packages/webhooks/src/backoff.ts", added: 27, removed: 0, state: "added" },
      ],
    },
    {
      id: "task-invoices-v1",
      title: "Remove the deprecated invoices v1 endpoint",
      repo: "arsh-ui/api",
      branch: "chore/remove-invoices-v1",
      baseBranch: "main",
      model: "claude-opus-5-5",
      status: "merged",
      startedAt: at(540),
      finishedAt: at(0),
      checks: "passed",
      pullRequest: { number: 476, state: "merged" },
      steps: [
        done("Cloned arsh-ui/api at main", 3),
        done("Installed dependencies with pnpm", 40),
        done("Found 6 callers of /v1/invoices", 18),
        done("Removed the route, handlers and fixtures", 241),
        done("Ran pnpm test, 139 passed", 72),
      ],
      files: [
        { path: "src/routes/v1/invoices.ts", added: 0, removed: 318, state: "deleted" },
        { path: "src/routes/v1/invoices.test.ts", added: 0, removed: 204, state: "deleted" },
        { path: "src/routes/index.ts", added: 2, removed: 9, state: "modified" },
        { path: "test/fixtures/invoices-v1.json", added: 0, removed: 96, state: "deleted" },
        { path: "docs/api/changelog.md", added: 10, removed: 0, state: "added" },
      ],
    },
  ];
}
