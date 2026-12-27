"use client";

import { cn } from "./cn";
import { DEFAULT_LABELS, formatTokens } from "./labels";
import type { AgentLoopIteration } from "./agent-loop-types";

export interface AgentLoopContextProps {
  iterations: AgentLoopIteration[];
  gatheredCount: number;
  columns: 1 | 2;
}

export function AgentLoopContext({
  iterations,
  gatheredCount,
  columns,
}: AgentLoopContextProps) {
  return (
    <div className="min-w-0">
      <div className="flex items-center justify-between gap-2 pb-2">
        <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
          {DEFAULT_LABELS.context}
        </span>
        <span className="inline-flex items-baseline gap-1 text-xs leading-4 tabular-nums text-muted">
          <span data-al-total-tokens className="font-medium text-foreground">
            0
          </span>
          <span>{DEFAULT_LABELS.tokens}</span>
        </span>
      </div>

      <ol
        aria-label={DEFAULT_LABELS.contextList}
        className={cn("m-0 grid list-none gap-1.5 p-0", columns === 2 ? "grid-cols-2" : "grid-cols-1")}
      >
        {iterations.map((iteration, index) => {
          const gathered = index < gatheredCount;
          const { gather } = iteration;
          return (
            <li
              key={index}
              data-al-slot={index}
              className={cn(
                "h-11 min-w-0 rounded-control border px-2 py-1.5 transition-colors duration-200 motion-reduce:transition-none",
                gathered ? "border-border-subtle bg-surface-muted/50" : "border-transparent",
              )}
            >
              <div
                data-al-slot-content
                className="flex h-full min-w-0 items-center gap-1.5"
                style={{ opacity: 0 }}
              >
                {gather.mark ? (
                  <span
                    aria-hidden="true"
                    className="inline-grid size-3.5 shrink-0 place-items-center [&>svg]:size-3.5"
                  >
                    {gather.mark}
                  </span>
                ) : null}
                <span className="flex min-w-0 flex-1 flex-col justify-center gap-0.5">
                  <span className="truncate text-[11px] font-medium leading-4 text-foreground">
                    <bdi>{gather.label}</bdi>
                  </span>
                  <span className="flex min-w-0 items-center gap-1 text-[11px] leading-4 text-muted">
                    {gather.detail ? <bdi className="truncate">{gather.detail}</bdi> : null}
                    <span className="ms-auto shrink-0 tabular-nums">
                      {formatTokens(gather.tokens)}
                    </span>
                  </span>
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
