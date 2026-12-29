import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Sunburst } from "../../components/arsh/components/sunburst";
import { formatSpend, spend } from "./data";

const PERIODS = ["Aug", "Sep"] as const;
type Period = (typeof PERIODS)[number];

export function SunburstDemo() {
  const [period, setPeriod] = useState<Period>("Sep");
  const data = useMemo(() => spend(period), [period]);
  const month = period === "Sep" ? "September" : "August";
  return (
    <div
      data-accent="blue"
      className="grid min-h-full w-full place-items-center bg-[color-mix(in_oklab,var(--foreground)_1%,var(--surface))] p-6 text-foreground sm:p-8"
    >
      <a href="#sunburst-demo-chart" className="sr-only focus:not-sr-only">
        Skip to chart
      </a>
      <section className="grid w-full max-w-[744px] gap-[17px] p-4 min-[560px]:rounded-[24px] min-[560px]:border min-[560px]:border-border min-[560px]:bg-surface min-[560px]:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-sm font-medium leading-[15px]">Cloud spend</h3>
            <p className="mt-[3px] text-[13px] leading-[1.45] text-muted">{month} 2026</p>
          </div>
          <div
            role="group"
            aria-label="Period"
            className="flex flex-none rounded-[14px] border border-border bg-surface-muted p-[3px]"
          >
            <div className="flex gap-0.5">
              {PERIODS.map((option) => {
                const active = period === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPeriod(option)}
                    className={`relative h-[30px] cursor-pointer rounded-[10px] px-3 text-[13px] font-medium leading-[1.45] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      active
                        ? "text-[light-dark(var(--accent),oklch(from_var(--accent)_calc(l_+_0.17)_calc(c_-_0.01)_calc(h_+_2)))]"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="sunburst-period"
                        transition={{ type: "spring", stiffness: 440, damping: 34, mass: 0.95 }}
                        className="absolute inset-0 rounded-[10px] border border-border bg-surface"
                      />
                    ) : null}
                    <span className="relative">{option}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <div id="sunburst-demo-chart">
          <Sunburst data={data} label={`Cloud spend, ${month} 2026`} formatValue={formatSpend} />
        </div>
      </section>
    </div>
  );
}
