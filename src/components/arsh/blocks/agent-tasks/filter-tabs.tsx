import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import type { AgentTaskFilter, AgentTasksLabels } from "./types";

function RollingCount({ value, active }: { value: number; active: boolean }) {
  const reduced = useReducedMotion();
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex h-[18px] min-w-[18px] items-center justify-center overflow-hidden rounded-full px-1",
        "text-[11px] leading-4 font-semibold tabular-nums @max-[520px]:hidden",
        active ? "bg-accent text-control-thumb" : "text-muted",
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={reduced ? { opacity: 0 } : { y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { y: -10, opacity: 0 }}
          transition={pickTransition(reduced, motionTokens.spring.snappy)}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

const FILTERS: AgentTaskFilter[] = ["all", "running", "review", "merged"];

export function FilterTabs({
  filter,
  counts,
  labels,
  onChange,
}: {
  filter: AgentTaskFilter;
  counts: Record<AgentTaskFilter, number>;
  labels: AgentTasksLabels;
  onChange: (filter: AgentTaskFilter) => void;
}) {
  const reduced = useReducedMotion();
  return (
    <div
      role="tablist"
      aria-label={labels.filters.all}
      className="flex max-w-full items-center gap-[2px] overflow-x-auto rounded-[14px] bg-surface-muted p-[3px]"
      onKeyDown={event => {
        const index = FILTERS.indexOf(filter);
        let next: number | null = null;
        if (event.key === "ArrowRight") next = (index + 1) % FILTERS.length;
        if (event.key === "ArrowLeft") next = (index - 1 + FILTERS.length) % FILTERS.length;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = FILTERS.length - 1;
        if (next === null) return;
        event.preventDefault();
        const value = FILTERS[next] as AgentTaskFilter;
        onChange(value);
        const root = event.currentTarget;
        requestAnimationFrame(() =>
          root.querySelector<HTMLButtonElement>(`[data-filter="${value}"]`)?.focus(),
        );
      }}
    >
      {FILTERS.map(value => {
        const active = filter === value;
        return (
          <button
            key={value}
            type="button"
            role="tab"
            data-filter={value}
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(value)}
            className={cn(
              "relative flex h-[30px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[11px] px-3",
              "text-[13px] leading-5 font-medium whitespace-nowrap outline-none",
              "focus-visible:ring-2 focus-visible:ring-accent/50",
              active ? "text-accent" : "text-muted hover:text-secondary",
            )}
          >
            {active && (
              <motion.span
                layoutId="agent-tasks-filter"
                className="absolute inset-0 rounded-[11px] border border-accent/25 bg-[color-mix(in_oklab,var(--accent)_8%,var(--surface))]"
                transition={pickTransition(reduced, motionTokens.spring.responsive)}
              />
            )}
            <span className="relative">{labels.filters[value]}</span>
            <span className="relative">
              <RollingCount value={counts[value]} active={active} />
            </span>
            <span className="sr-only">{counts[value]}</span>
          </button>
        );
      })}
    </div>
  );
}
