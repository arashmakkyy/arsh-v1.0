import type { AgentPlanModel, AgentPlanStep } from "./types";

export const DEFAULT_GOAL = "Add rate limiting to the public API";

export const DEFAULT_MODEL: AgentPlanModel = {
  name: "Claude Opus 5.5",
};

export const DEFAULT_STEPS: AgentPlanStep[] = [
  {
    id: "routes",
    title: "Read the public API routes and list every endpoint",
    state: "pending",
  },
  {
    id: "strategy",
    title: "Choose a sliding window limiter and storage strategy",
    state: "pending",
  },
  {
    id: "redis",
    title: "Keep request counters in Redis with a 60 second TTL",
    state: "pending",
  },
  {
    id: "headers",
    title: "Add rate limit headers and 429 responses",
    state: "pending",
  },
  {
    id: "limits",
    title: "Add per-route limits for authentication and search",
    state: "pending",
  },
  {
    id: "verify",
    title: "Run the integration tests and check load limits",
    state: "pending",
  },
];

export const DEFAULT_SUMMARY =
  "Sliding-window rate limiting is live on every public route, with Redis counters, an in-memory fallback, and clear 429 responses.";

export const SUGGESTED_STEPS: string[] = [
  "Return rate limit headers on every throttled response",
  "Document the 429 response and retry window",
  "Add a burst allowance for trusted internal clients",
];

export const SIM_SCRIPTS: Record<
  string,
  { substeps: string[]; duration: number; failError?: string }
> = {
  routes: {
    substeps: ["Read src/server/routes.ts", "Found 12 public endpoints"],
    duration: 32,
  },
  strategy: {
    substeps: ["Searched limiter patterns", "Measured Redis latency"],
    duration: 41,
  },
  redis: {
    substeps: ["Read lib/redis.ts", "Edited middleware/limiter.ts", "Ran 6 tests"],
    duration: 44,
  },
  headers: {
    substeps: ["Edited middleware/headers.ts", "Ran 6 tests"],
    duration: 36,
    failError: "2 integration tests timed out after 10s.",
  },
  limits: {
    substeps: ["Read route policies", "Edited config/limits.ts"],
    duration: 50,
  },
  "memory-fallback": {
    substeps: ["Created lib/memory-store.ts", "Ran 4 tests"],
    duration: 36,
  },
  verify: {
    substeps: ["Ran 24 integration tests", "Measured 1,200 requests per second"],
    duration: 36,
  },
};

export const SIM_INSERTED_STEP = {
  id: "memory-fallback",
  title: "Fall back to in-memory counters when Redis is down",
  note: "Added by agent",
};
