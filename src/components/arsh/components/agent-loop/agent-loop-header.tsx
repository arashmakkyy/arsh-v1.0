"use client";

import { cn } from "./cn";
import { AgentLoopStatusBadge } from "./agent-loop-status";
import type { AgentLoopStatus } from "./agent-loop-types";

export interface AgentLoopHeaderProps {
  titleId: string;
  title: string;
  phase: AgentLoopStatus;
  task: string;
  summary: string;
  reduced: boolean;
}

const CAPTION_LAYER = "col-start-1 row-start-1 min-w-0";

export function AgentLoopHeader({
  titleId,
  title,
  phase,
  task,
  summary,
  reduced,
}: AgentLoopHeaderProps) {
  const ended = phase === "done" || phase === "stopped";
  const fade = reduced ? null : "transition-[opacity,visibility] duration-200 ease-out";

  return (
    <header className="px-4 pb-2 pt-4">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <h2
          id={titleId}
          className="min-w-0 truncate text-sm font-semibold leading-5 tracking-tight text-foreground"
        >
          {title}
        </h2>
        <AgentLoopStatusBadge phase={phase} reduced={reduced} />
      </div>

      <div className="mt-2 grid min-w-0 text-sm leading-5">
        <p
          aria-hidden={ended || undefined}
          className={cn(
            CAPTION_LAYER,
            fade,
            "text-secondary",
            ended ? "invisible opacity-0" : "visible opacity-100",
          )}
        >
          <bdi>{task}</bdi>
        </p>
        <p
          aria-hidden={ended ? undefined : true}
          className={cn(
            CAPTION_LAYER,
            fade,
            "text-foreground",
            ended ? "visible opacity-100" : "invisible opacity-0",
          )}
        >
          <bdi>{summary}</bdi>
        </p>
      </div>
    </header>
  );
}
