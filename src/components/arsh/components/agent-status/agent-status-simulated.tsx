"use client";

import { AgentStatusView } from "./agent-status-view";
import { useAgentRunSimulation } from "./use-simulation";
import type { AgentStatusProps } from "./types";

function composeHandlers(first?: () => void, second?: () => void): (() => void) | undefined {
  if (!first && !second) return undefined;
  return () => {
    first?.();
    second?.();
  };
}

export function SimulatedAgentStatus(props: AgentStatusProps) {
  const sim = useAgentRunSimulation({ labels: props.labels });
  const notice = [sim.notice, props.notice].filter(Boolean).join(" ") || undefined;
  return (
    <AgentStatusView
      status={sim.status ?? "idle"}
      activity={sim.activity}
      steps={sim.steps}
      startedAt={sim.startedAt}
      endedAt={sim.endedAt}
      notice={notice}
      labels={sim.labels}
      agent={props.agent ?? sim.agent}
      onPause={composeHandlers(sim.onPause, props.onPause)}
      onResume={composeHandlers(sim.onResume, props.onResume)}
      onStop={composeHandlers(sim.onStop, props.onStop)}
      onApprove={composeHandlers(sim.onApprove, props.onApprove)}
      onDeny={composeHandlers(sim.onDeny, props.onDeny)}
      onRetry={composeHandlers(sim.onRetry, props.onRetry)}
      onOpenRun={composeHandlers(sim.onOpenRun, props.onOpenRun)}
      settleAfter={props.settleAfter}
      align={props.align}
      expanded={props.expanded}
      defaultExpanded={props.defaultExpanded}
      onExpandedChange={props.onExpandedChange}
      maxSteps={props.maxSteps}
      className={props.className}
    />
  );
}
