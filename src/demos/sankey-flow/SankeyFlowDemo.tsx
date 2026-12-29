import { useState } from "react";
import { motion } from "motion/react";
import { SankeyFlow } from "../../components/arsh/components/sankey-flow";
import { NODES, PERIODS, type Period } from "./data";

const OPTIONS = ["Q2", "Q3"] as const;

export function SankeyFlowDemo() {
  const [period, setPeriod] = useState<Period>("Q3");
  const data = PERIODS[period];
  return (
    <div
      data-accent="blue"
      className="grid min-h-full w-full place-items-center bg-[color-mix(in_oklab,var(--foreground)_1%,var(--surface))] p-5 text-foreground sm:p-8"
    >
      <section className="grid w-full max-w-[744px] gap-4 p-3 sm:rounded-[24px] sm:border sm:border-border sm:bg-surface sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-[15px] font-medium leading-[16.5px]">
              Signup journey
            </h3>
            <p className="mt-[2px] text-xs leading-[17.4px] text-muted">
              <bdi dir="ltr">{data.meta}</bdi>
            </p>
          </div>
          <div
            role="group"
            aria-label="Quarter"
            className="flex flex-none rounded-[14px] border border-border bg-surface-muted p-[3px]"
          >
            <div className="flex gap-0.5">
              {OPTIONS.map((option) => {
                const active = period === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPeriod(option)}
                    style={
                      active
                        ? {
                            color:
                              "light-dark(var(--accent), oklch(from var(--accent) max(l, 0.72) c h))",
                          }
                        : undefined
                    }
                    className={`relative h-[30px] cursor-pointer rounded-[10px] px-3 text-[13px] font-medium leading-[1.45] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      active ? "" : "text-muted hover:text-foreground"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="sankey-flow-period"
                        transition={{
                          type: "spring",
                          stiffness: 440,
                          damping: 34,
                          mass: 0.95,
                        }}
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
        <SankeyFlow
          nodes={NODES}
          links={[...data.links]}
          label={data.label}
          columns={["Source", "Activation", "Plan", "90 days"]}
          unit="people"
          totalLabel="signups"
        />
      </section>
    </div>
  );
}
