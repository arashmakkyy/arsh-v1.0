import { useState } from "react";
import { RotateCcw } from "lucide-react";
import {
  AgentStatus,
  useAgentRunSimulation,
  type AgentRunScenarioId,
} from "../../components/arsh/components/agent-status";

const SCENARIOS: Array<{ id: AgentRunScenarioId; label: string }> = [
  { id: "coding", label: "Coding agent" },
  { id: "research", label: "Research agent" },
];

export function AgentStatusDemo() {
  const [scenarioId, setScenarioId] = useState<AgentRunScenarioId>("coding");
  const { replay, ...agentProps } = useAgentRunSimulation({ scenarioId });

  return (
    <div className="flex min-h-full w-full justify-center overflow-auto bg-background p-4 font-sans text-foreground sm:p-6">
      <div className="flex w-full max-w-[720px] flex-col items-center gap-6">
        <div className="flex min-h-[360px] w-full items-start justify-center pt-16">
          <AgentStatus {...agentProps} />
        </div>

        <div className="flex max-w-full flex-wrap items-center justify-center gap-2">
          <div
            role="group"
            aria-label="Simulation scenario"
            className="flex items-center gap-0.5 rounded-full border border-border bg-surface-muted p-0.5"
          >
            {SCENARIOS.map(scenario => {
              const active = scenario.id === scenarioId;
              return (
                <button
                  key={scenario.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setScenarioId(scenario.id)}
                  className={[
                    "h-9 cursor-pointer rounded-full px-4 text-sm font-medium transition-colors duration-150",
                    "outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset",
                    active
                      ? "bg-surface text-foreground shadow-resting"
                      : "text-secondary hover:text-foreground",
                  ].join(" ")}
                >
                  {scenario.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={replay}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-medium text-foreground shadow-resting transition-colors duration-150 hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset focus-visible:outline-none"
          >
            <RotateCcw size={16} strokeWidth={1.75} aria-hidden="true" />
            Replay
          </button>
        </div>
      </div>
    </div>
  );
}
