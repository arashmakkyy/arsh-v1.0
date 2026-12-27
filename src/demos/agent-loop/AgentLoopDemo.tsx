"use client";

import { useState } from "react";
import {
  AgentLoop,
  GithubMark,
  SlackColorMark,
  type AgentLoopIteration,
} from "../../components/arsh/components/agent-loop";

const DEPLOY_TASK = "Fix the failing deploy on main and tell #releases.";

const DEPLOY_SUMMARY =
  "The build cache was stale. Cleared it, the deploy passed and #releases knows.";

const DEPLOY_ITERATIONS: AgentLoopIteration[] = [
  {
    gather: { label: "Build log", detail: "Step 4 of 9 failed", tokens: 3200 },
    calls: [
      {
        tool: "GitHub",
        mark: <GithubMark />,
        action: "Read workflow run",
        result: "Cache key mismatch",
        status: "error",
      },
    ],
    verify: { passed: false, note: "Fix not applied yet" },
  },
  {
    gather: {
      label: "Workflow file",
      detail: "deploy.yml, 84 lines",
      tokens: 1900,
      mark: <GithubMark />,
    },
    calls: [
      {
        tool: "GitHub",
        mark: <GithubMark />,
        action: "Clear cache and rerun",
        result: "Deploy passed in 3m 12s",
      },
      {
        tool: "Slack",
        mark: <SlackColorMark />,
        action: "Post update",
        result: "Posted in #releases",
      },
    ],
    verify: { passed: true, note: "Deploy green, team told" },
  },
];

const SCENARIOS = [
  { id: "triage", label: "Sample triage" },
  { id: "deploy", label: "Deploy with retry" },
] as const;

type ScenarioId = (typeof SCENARIOS)[number]["id"];

export function AgentLoopDemo() {
  const [scenario, setScenario] = useState<ScenarioId>("triage");
  const deploy = scenario === "deploy";

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-4 font-sans text-foreground sm:p-6">
      <div className="flex w-full max-w-[760px] flex-col gap-3">
        <div
          role="group"
          aria-label="Sample run"
          className="inline-flex w-fit items-center gap-0.5 rounded-control border border-border bg-surface-muted/70 p-0.5"
        >
          {SCENARIOS.map((item) => {
            const active = item.id === scenario;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setScenario(item.id)}
                className={[
                  "inline-flex h-7 items-center justify-center rounded-[9px] px-2.5 text-xs font-medium leading-none outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset motion-reduce:transition-none",
                  active
                    ? "bg-surface text-foreground shadow-resting ring-1 ring-border"
                    : "text-muted hover:text-foreground",
                ].join(" ")}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <AgentLoop
          key={scenario}
          iterations={deploy ? DEPLOY_ITERATIONS : undefined}
          task={deploy ? DEPLOY_TASK : undefined}
          summary={deploy ? DEPLOY_SUMMARY : undefined}
        />

        <p className="text-xs leading-5 text-muted">
          <bdi>
            Illustrative run with sample tool calls and results. Nothing calls a real service.
          </bdi>
        </p>
      </div>
    </div>
  );
}
