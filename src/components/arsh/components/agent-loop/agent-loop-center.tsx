"use client";

import { Check, X } from "lucide-react";
import { cn } from "./cn";
import { DEFAULT_LABELS } from "./labels";
import { RollingNumber } from "./agent-loop-rolling-number";
import type { AgentLoopModel, AgentLoopStatus } from "./agent-loop-types";
import type { AgentLoopGeometry } from "./geometry";

export interface AgentLoopCenterProps {
  geometry: AgentLoopGeometry;
  model: AgentLoopModel | null;
  loopCount: number;
  currentLoop: number;
  phase: AgentLoopStatus;
  reduced: boolean;
}

const LAYER =
  "col-start-1 row-start-1 grid place-items-center transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none";

export function AgentLoopCenter({
  geometry,
  model,
  loopCount,
  currentLoop,
  phase,
  reduced,
}: AgentLoopCenterProps) {
  const normal = phase !== "done" && phase !== "stopped";
  const width = Math.max(92, Math.round(geometry.radius * 1.74));
  const hasCounter = loopCount > 0;

  return (
    <div
      className="pointer-events-none absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center text-center"
      style={{ left: geometry.cx, top: geometry.cy, width }}
    >
      <div
        aria-hidden={normal ? undefined : true}
        className={cn(
          LAYER,
          "flex-col gap-1",
          normal ? "scale-100 opacity-100" : "scale-[0.92] opacity-0",
        )}
      >
        {model ? (
          <span className="flex max-w-full min-w-0 items-center justify-center gap-1.5 text-xs font-medium leading-4 text-foreground">
            {model.mark ? (
              <span
                aria-hidden="true"
                className="inline-grid size-3.5 shrink-0 place-items-center [&>svg]:size-3.5"
              >
                {model.mark}
              </span>
            ) : null}
            <span className="truncate">{model.name}</span>
          </span>
        ) : null}
        {hasCounter ? (
          <span className="inline-flex items-baseline justify-center gap-1 text-[11px] leading-4 tabular-nums text-muted">
            <span aria-hidden="true" className="inline-flex items-baseline gap-1 whitespace-nowrap">
              <span>Loop</span>
              <RollingNumber value={currentLoop} max={loopCount} reduced={reduced} className="font-medium text-foreground" />
              <span>of {loopCount}</span>
            </span>
            <span className="sr-only">{DEFAULT_LABELS.loop(currentLoop, loopCount)}</span>
          </span>
        ) : null}
      </div>

      <div
        aria-hidden={phase === "done" ? undefined : true}
        className={cn(
          LAYER,
          phase === "done" ? "scale-100 opacity-100" : "scale-[0.8] opacity-0",
        )}
      >
        <span className="grid size-10 place-items-center rounded-full bg-[var(--al-accent)] text-background shadow-resting">
          <Check size={20} strokeWidth={2.6} aria-hidden="true" />
        </span>
        <span className="sr-only">{DEFAULT_LABELS.status.done}</span>
      </div>

      <div
        aria-hidden={phase === "stopped" ? undefined : true}
        className={cn(
          LAYER,
          phase === "stopped" ? "scale-100 opacity-100" : "scale-[0.8] opacity-0",
        )}
      >
        <span className="grid size-10 place-items-center rounded-full bg-danger text-background shadow-resting">
          <X size={20} strokeWidth={2.6} aria-hidden="true" />
        </span>
        <span className="sr-only">{DEFAULT_LABELS.status.stopped}</span>
      </div>
    </div>
  );
}
