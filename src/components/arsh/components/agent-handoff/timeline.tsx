"use client";

import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "./cn";
import { DEFAULT_LABELS, joinedMeta } from "./defaults";
import { Avatar } from "./marks";
import type { HandoffAgent } from "./types";

export function TimelineNode({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className="relative z-10 flex justify-center">
      <span
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-full border border-border bg-surface shadow-resting [@container(max-width:400px)]:size-7",
          className,
        )}
      >
        {children}
      </span>
    </div>
  );
}

export function ThinkingLine({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-1.5 pt-0.5">
      <span className="arsh-handoff-loop arsh-handoff-shimmer text-xs font-medium">
        {label}…
      </span>
    </div>
  );
}

export function TypingDots({
  label,
  agent,
}: {
  label: string;
  agent?: HandoffAgent;
}) {
  return (
    <div className="flex items-center gap-2" role="img" aria-label={label}>
      {agent ? (
        <Avatar
          name={agent.name}
          src={agent.avatar}
          className="size-6 border-0 text-[9px]"
        />
      ) : null}
      <span
        aria-hidden="true"
        className="arsh-handoff-dots inline-flex h-9 items-center gap-1 rounded-[16px] rounded-es-md border border-border-subtle bg-surface-muted px-3.5"
      >
        <span className="arsh-handoff-loop size-1.5 rounded-full bg-muted" />
        <span className="arsh-handoff-loop size-1.5 rounded-full bg-muted" />
        <span className="arsh-handoff-loop size-1.5 rounded-full bg-muted" />
      </span>
    </div>
  );
}

export function AgentJoinStep({
  agent,
  children,
}: {
  agent: HandoffAgent;
  children?: ReactNode;
}) {
  const meta = joinedMeta(agent);
  return (
    <section className="relative grid grid-cols-[32px_minmax(0,1fr)] gap-x-3 [@container(max-width:400px)]:grid-cols-[28px_minmax(0,1fr)] [@container(max-width:400px)]:gap-x-2.5">
      <div className="relative z-10 flex justify-center">
        <Avatar
          name={agent.name}
          src={agent.avatar}
          className="size-8 shadow-resting [@container(max-width:400px)]:size-7"
        />
      </div>
      <div className="min-w-0">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5 pb-2">
          <span className="truncate text-xs font-semibold text-foreground">
            {DEFAULT_LABELS.joined(agent.name)}
          </span>
          {meta ? (
            <span className="truncate text-[11px] leading-none text-muted">{meta}</span>
          ) : null}
        </div>
        {children ? <div className="flex flex-col gap-2">{children}</div> : null}
      </div>
    </section>
  );
}

export function ResolvedStep() {
  return (
    <section className="relative grid grid-cols-[32px_minmax(0,1fr)] gap-x-3 [@container(max-width:400px)]:grid-cols-[28px_minmax(0,1fr)] [@container(max-width:400px)]:gap-x-2.5">
      <TimelineNode className="border-success/30 bg-success/10 text-success">
        <Check size={14} strokeWidth={2.4} aria-hidden="true" />
      </TimelineNode>
      <div className="min-w-0 pt-1">
        <p className="text-xs font-semibold text-foreground">
          {DEFAULT_LABELS.status.resolved}
        </p>
        <p className="mt-1 text-[11px] leading-4 text-muted">
          {DEFAULT_LABELS.resolvedNote}
        </p>
      </div>
    </section>
  );
}
