"use client";

import { AgentStatusView } from "./agent-status-view";
import { SimulatedAgentStatus } from "./agent-status-simulated";
import type { AgentStatusProps } from "./types";

export function AgentStatus(props: AgentStatusProps) {
  if (props.status === undefined) return <SimulatedAgentStatus {...props} />;
  return <AgentStatusView {...props} status={props.status} />;
}

export default AgentStatus;
