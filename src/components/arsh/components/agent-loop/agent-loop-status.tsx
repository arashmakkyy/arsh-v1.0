"use client";

import { Circle, CircleCheck, CirclePause, CircleX, LoaderCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "./cn";
import { DEFAULT_LABELS } from "./labels";
import type { AgentLoopStatus } from "./agent-loop-types";

const STATUS_ORDER: AgentLoopStatus[] = ["ready", "running", "paused", "done", "stopped"];

const STATUS_ICONS: Record<AgentLoopStatus, LucideIcon> = {
  ready: Circle,
  running: LoaderCircle,
  paused: CirclePause,
  done: CircleCheck,
  stopped: CircleX,
};

const STATUS_TONES: Record<AgentLoopStatus, string> = {
  ready: "border-border bg-surface-muted/70 text-secondary",
  running:
    "border-[color-mix(in_oklab,var(--al-accent)_28%,transparent)] bg-[color-mix(in_oklab,var(--al-accent)_10%,transparent)] text-foreground",
  paused: "border-border bg-surface-muted/70 text-secondary",
  done: "border-success/25 bg-success/10 text-success",
  stopped: "border-danger/25 bg-danger/10 text-danger",
};

export interface AgentLoopStatusBadgeProps {
  phase: AgentLoopStatus;
  reduced: boolean;
}

export function AgentLoopStatusBadge({ phase, reduced }: AgentLoopStatusBadgeProps) {
  return (
    <span className="relative inline-grid shrink-0">
      {STATUS_ORDER.map((status) => {
        const Icon = STATUS_ICONS[status];
        const active = status === phase;
        const spinning = status === "running" && active && !reduced;
        return (
          <span
            key={status}
            aria-hidden={active ? undefined : true}
            className={cn(
              "col-start-1 row-start-1 inline-flex h-7 items-center justify-self-end gap-1.5 whitespace-nowrap rounded-pill border px-2.5 text-xs font-medium leading-none transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none",
              STATUS_TONES[status],
              active ? "scale-100 opacity-100" : "pointer-events-none scale-[0.96] opacity-0",
            )}
          >
            <Icon
              size={13}
              strokeWidth={2.2}
              aria-hidden="true"
              className={cn(
                "shrink-0",
                status === "running" && "text-[var(--al-accent)]",
                spinning && "animate-spin motion-reduce:animate-none",
              )}
            />
            <span>{DEFAULT_LABELS.status[status]}</span>
          </span>
        );
      })}
    </span>
  );
}
