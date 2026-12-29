import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";
import { ACCENT_TEXT, OVER_TEXT } from "./rows";
import type { BudgetPeriod, BudgetVarianceLabels } from "./types";

export function Header({
  title,
  description,
  periods,
  periodId,
  labels,
  onChange,
}: {
  title: string;
  description?: string;
  periods: BudgetPeriod[];
  periodId: string;
  labels: BudgetVarianceLabels;
  onChange: (id: string) => void;
}) {
  const reduced = useReducedMotion();
  return (
          <header className="flex flex-col gap-3 @min-[760px]:flex-row @min-[760px]:items-start @min-[760px]:justify-between @min-[760px]:gap-x-6">
            <div>
              <h2 className="text-[15px] leading-[1.1] font-medium">{title}</h2>
              <p className="text-[13px] leading-[1.45] text-muted">
                <bdi>{description}</bdi>
              </p>
            </div>
            <div
              role="group"
              aria-label={labels.periodGroup}
              className="flex w-full gap-[2px] rounded-[14px] border border-border bg-surface-muted p-[3px] @min-[760px]:w-auto"
              onKeyDown={(e) => {
                if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                const i = periods.findIndex((p) => p.id === periodId);
                const dir = e.key === "ArrowRight" ? 1 : -1;
                const rtl = document.documentElement.dir === "rtl";
                const next = periods[i + (rtl ? -dir : dir)];
                if (next) {
                  e.preventDefault();
                  onChange(next.id);
                  (e.currentTarget.children[i + (rtl ? -dir : dir)] as HTMLElement)?.focus();
                }
              }}
            >
              {periods.map((p) => {
                const selected = p.id === periodId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => onChange(p.id)}
                    className={`relative h-[30px] flex-1 cursor-pointer rounded-[11px] px-3 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent @min-[760px]:flex-none ${
                      selected ? ACCENT_TEXT : "text-muted hover:text-foreground"
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="budget-variance-period"
                        transition={pickTransition(reduced, motionTokens.spring.responsive)}
                        className="absolute inset-0 rounded-[11px] border border-border bg-surface"
                      />
                    )}
                    <span className="relative z-10">
                      <bdi>{p.label}</bdi>
                    </span>
                  </button>
                );
              })}
            </div>
          </header>
  );
}

export function Legend({
  labels,
  ranges,
}: {
  labels: BudgetVarianceLabels;
  ranges: [number, number];
}) {
  return (
            <div className="flex flex-wrap gap-x-5 gap-y-2 px-3 pt-3.5 text-xs text-muted">
              <span className="flex items-center gap-2">
                <i aria-hidden="true" className="block h-1 w-3.5 bg-accent dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.1,0.68)))_c_h)]" />
                {labels.actual}
              </span>
              <span className="flex items-center gap-2">
                <i aria-hidden="true" className="block h-3 w-[2px] rounded-[1px] bg-foreground" />
                {labels.budget}
              </span>
              <span className="flex items-center gap-2">
                <i aria-hidden="true" className={`block h-1 w-3.5 ${OVER_TEXT.replace("text-", "bg-")}`} />
                {labels.legendOver}
              </span>
              <span className="flex items-center gap-2">
                <i
                  aria-hidden="true"
                  className="block h-2.5 w-3.5 rounded-[2px] bg-[color-mix(in_oklab,var(--foreground)_11%,transparent)]"
                />
                <bdi>{labels.legendBand(Math.round(ranges[0] * 100), Math.round(ranges[1] * 100))}</bdi>
              </span>
            </div>
  );
}
