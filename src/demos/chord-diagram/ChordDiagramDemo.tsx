import { useState } from "react";
import { motion } from "motion/react";
import { ChordDiagram } from "../../components/arsh/components/chord-diagram";
import { CATEGORIES, GROUPS, MATRICES } from "./data";

const PERIODS = ["Q2", "Q3"] as const;

export function ChordDiagramDemo() {
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>("Q3");
  return (
    <div
      data-accent="blue"
      className="grid min-h-full w-full place-items-center bg-[color-mix(in_oklab,var(--foreground)_1%,var(--surface))] p-5 text-foreground sm:p-8"
    >
      <section className="grid w-full max-w-[744px] gap-[18px] p-5 sm:rounded-[24px] sm:border sm:border-border sm:bg-surface">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-sm font-medium leading-[15px]">Team handoffs</h3>
            <p className="mt-[3px] text-[13px] leading-[1.45] text-muted">Tickets, {period} 2026</p>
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
                      active ? "text-accent" : "text-muted hover:text-foreground"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="chord-diagram-period"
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
        <ChordDiagram
          groups={GROUPS}
          matrix={MATRICES[period]!}
          categories={CATEGORIES}
          label={`Tickets handed between teams, ${period} 2026`}
        />
      </section>
    </div>
  );
}
