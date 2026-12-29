import { useRef, useState } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { Check, CircleMinus, X } from "lucide-react";
import { durationWords, runDate, runWhen } from "./schedule";
import type { AgentRoutinesLabels, Routine, RoutineRunStatus } from "./types";

const TICK_BG: Record<RoutineRunStatus, string> = {
  success: "oklch(from var(--tone-green) calc(l * 1.04) calc(c * 1.35) calc(h - 12))",
  failed: "oklch(from var(--tone-rose) calc(l + 0.2) calc(c * 0.72) h)",
  skipped: "color-mix(in oklch, var(--foreground) 15%, transparent)",
};

export function statusWord(status: RoutineRunStatus, labels: AgentRoutinesLabels): string {
  return status === "success" ? labels.succeeded : status === "failed" ? labels.failed : labels.skipped;
}

export function StatusIcon({ status, size = 12 }: { status: RoutineRunStatus; size?: number }) {
  if (status === "success") return <Check size={size} strokeWidth={1.5} aria-hidden="true" />;
  if (status === "failed") return <X size={size} strokeWidth={1.5} aria-hidden="true" />;
  return <CircleMinus size={size} strokeWidth={1.5} aria-hidden="true" />;
}

interface TicksProps {
  routine: Routine;
  now: Date;
  labels: AgentRoutinesLabels;
}

/** Last 14 runs as tinted ticks; one tab stop with a roving index. */
export function Ticks({ routine, now, labels }: TicksProps) {
  const runs = routine.history.slice(-14);
  const [active, setActive] = useState(runs.length - 1);
  const refs = useRef<Array<HTMLSpanElement | null>>([]);
  const counts = {
    success: runs.filter(r => r.status === "success").length,
    failed: runs.filter(r => r.status === "failed").length,
    skipped: runs.filter(r => r.status === "skipped").length,
  };
  const groupLabel =
    `${routine.name}, last ${runs.length} runs: ${counts.success} succeeded, ` +
    `${counts.failed} failed, ${counts.skipped} skipped`;

  const move = (index: number) => {
    const next = Math.max(0, Math.min(runs.length - 1, index));
    setActive(next);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="group"
      aria-label={groupLabel}
      className="flex h-[14px] shrink-0 items-center gap-[3px]"
      onKeyDown={event => {
        const rtl = document.dir === "rtl";
        if (event.key === "ArrowRight") { event.preventDefault(); move(active + (rtl ? -1 : 1)); }
        if (event.key === "ArrowLeft") { event.preventDefault(); move(active + (rtl ? 1 : -1)); }
        if (event.key === "Home") { event.preventDefault(); move(0); }
        if (event.key === "End") { event.preventDefault(); move(runs.length - 1); }
      }}
    >
      {runs.map((run, index) => {
        const when = runWhen(runDate(run), now, labels);
        const label = `${statusWord(run.status, labels)}, ${when}, ${durationWords(run.durationMs)}: ${run.summary}`;
        return (
          <Tooltip.Root key={run.id}>
            <Tooltip.Trigger asChild>
              <span
                ref={el => { refs.current[index] = el; }}
                tabIndex={index === Math.min(active, runs.length - 1) ? 0 : -1}
                role="img"
                aria-label={label}
                onFocus={() => setActive(index)}
                className="block h-[14px] w-[4px] shrink-0 rounded-[2px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                style={{ backgroundColor: TICK_BG[run.status] }}
              />
            </Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Content
                side="top"
                sideOffset={6}
                className="z-50 max-w-[260px] rounded-[10px] border border-border-subtle bg-surface px-2.5 py-2 shadow-floating"
              >
                <span className="flex items-center gap-1.5 text-xs leading-4 font-medium text-foreground">
                  <StatusIcon status={run.status} />
                  <bdi dir="ltr">{`${statusWord(run.status, labels)} · ${when} · ${durationWords(run.durationMs)}`}</bdi>
                </span>
                <span className="mt-0.5 block text-xs leading-4 text-muted">
                  <bdi dir="ltr">{run.summary}</bdi>
                </span>
              </Tooltip.Content>
            </Tooltip.Portal>
          </Tooltip.Root>
        );
      })}
    </div>
  );
}
