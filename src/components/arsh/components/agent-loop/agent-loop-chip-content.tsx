"use client";

import { Check, LoaderCircle, RotateCcw, X } from "lucide-react";
import { cn } from "./cn";
import { DEFAULT_LABELS } from "./labels";
import type { AgentLoopIteration } from "./agent-loop-types";
import type { TimelineBeat } from "./timeline";

export interface AgentLoopChipContentProps {
  beat: TimelineBeat;
  iterations: AgentLoopIteration[];
  spinning: boolean;
  resolved?: boolean;
}

export function AgentLoopChipContent({
  beat,
  iterations,
  spinning,
  resolved = false,
}: AgentLoopChipContentProps) {
  const iteration = iterations[beat.iteration];
  if (!iteration) return null;
  const pendingStyle = { opacity: resolved ? 0 : 1 };
  const resultStyle = { opacity: resolved ? 1 : 0 };
  const spinnerStyle = { opacity: resolved ? 0 : 1 };
  const isCall = beat.kind === "call";
  const call = isCall ? iteration.calls[beat.callIndex] : undefined;

  return (
    <div className="flex h-full min-w-0 flex-1 items-center gap-2">
      <span className="relative grid size-4 shrink-0 place-items-center">
        <LoaderCircle
          data-al-chip-spinner
          size={14}
          strokeWidth={2.2}
          aria-hidden="true"
          className={cn(
            "absolute text-muted",
            spinning && "animate-spin motion-reduce:animate-none",
          )}
          style={spinnerStyle}
        />
        {beat.failed ? (
          isCall ? (
            <X
              data-al-chip-err
              size={14}
              strokeWidth={2.4}
              aria-hidden="true"
              className="absolute text-danger"
              style={resultStyle}
            />
          ) : (
            <RotateCcw
              data-al-chip-err
              size={13}
              strokeWidth={2.2}
              aria-hidden="true"
              className="absolute text-warning"
              style={resultStyle}
            />
          )
        ) : (
          <Check
            data-al-chip-ok
            size={14}
            strokeWidth={2.4}
            aria-hidden="true"
            className="absolute text-success"
            style={resultStyle}
          />
        )}
      </span>

      {isCall && call ? (
        <span className="flex min-w-0 flex-1 flex-col justify-center gap-0.5">
          <span className="flex min-w-0 items-center gap-1 text-[11px] font-medium leading-4 text-foreground">
            {call.mark ? (
              <span
                aria-hidden="true"
                className="inline-grid size-3.5 shrink-0 place-items-center [&>svg]:size-3.5"
              >
                {call.mark}
              </span>
            ) : null}
            <span className="truncate">{call.tool}</span>
          </span>
          <span className="relative grid min-w-0 text-[11px] leading-4">
            <span
              data-al-chip-pending-text
              className="col-start-1 row-start-1 truncate text-muted"
              style={pendingStyle}
            >
              {call.action}
            </span>
            <span
              data-al-chip-result-text
              className={cn(
                "col-start-1 row-start-1 truncate",
                beat.failed ? "text-danger" : "text-secondary",
              )}
              style={resultStyle}
            >
              {beat.failed ? (
                <span className="sr-only">{DEFAULT_LABELS.failedPrefix}</span>
              ) : null}
              {call.result}
            </span>
          </span>
        </span>
      ) : null}

      {!isCall ? (
        <span className="flex min-w-0 flex-1 flex-col justify-center gap-0.5">
          <span className="relative grid min-w-0 text-[11px] font-medium leading-4">
            <span
              data-al-chip-pending-text
              className="col-start-1 row-start-1 truncate text-muted"
              style={pendingStyle}
            >
              {DEFAULT_LABELS.verifyPending}
            </span>
            <span
              data-al-chip-result-text
              className={cn(
                "col-start-1 row-start-1 truncate",
                beat.failed ? "text-warning" : "text-foreground",
              )}
              style={resultStyle}
            >
              {beat.failed ? DEFAULT_LABELS.retry : DEFAULT_LABELS.checkPassed}
            </span>
          </span>
          <span
            data-al-chip-note
            className={cn(
              "truncate text-[11px] leading-4",
              beat.failed ? "text-secondary" : "text-muted",
            )}
            style={resultStyle}
          >
            {iteration.verify.note}
          </span>
        </span>
      ) : null}
    </div>
  );
}
