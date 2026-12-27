"use client";

import { StatusBadge } from "./status-badge";
import type { HandoffAgent, HandoffAssistant, HandoffStage } from "./types";

export interface AgentHandoffHeaderProps {
  titleId: string;
  title: string;
  subtitle?: string;
  stage: HandoffStage;
  assistant?: HandoffAssistant;
  agent?: HandoffAgent;
  reduced: boolean;
}

export function AgentHandoffHeader({
  titleId,
  title,
  subtitle,
  stage,
  assistant,
  agent,
  reduced,
}: AgentHandoffHeaderProps) {
  return (
    <header className="flex flex-none items-center justify-between gap-3 border-b border-border-subtle bg-surface px-4 py-3.5 [@container(max-width:400px)]:gap-2 [@container(max-width:400px)]:px-3 [@container(max-width:400px)]:py-3">
      <div className="min-w-0 flex-1">
        <h2
          id={titleId}
          className="truncate font-display text-base font-semibold leading-tight tracking-display text-foreground"
        >
          {title}
        </h2>
        {subtitle ? (
          <p className="mt-1 truncate text-xs leading-none text-muted">{subtitle}</p>
        ) : null}
      </div>
      <StatusBadge
        stage={stage}
        assistant={assistant}
        agent={agent}
        reduced={reduced}
      />
    </header>
  );
}
