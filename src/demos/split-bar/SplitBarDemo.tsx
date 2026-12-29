import { useState } from "react";
import { motion } from "motion/react";
import { SplitBar, type SplitSegment } from "../../components/arsh/components/split-bar";

const PERIODS: Array<{ id: string; label: string; values: number[] }> = [
  { id: "7d", label: "7 days", values: [41280, 24630, 18940, 9870, 3120, 1460] },
  { id: "30d", label: "30 days", values: [168420, 88910, 97350, 51240, 9870, 5310] },
  { id: "90d", label: "90 days", values: [462900, 301450, 214880, 93700, 38260, 12940] },
];

const SOURCES = ["Organic", "Direct", "Paid", "Social", "Referral", "Other"];

export function SplitBarDemo() {
  const [periodId, setPeriodId] = useState("7d");
  const period = PERIODS.find((p) => p.id === periodId) ?? PERIODS[0]!;
  const segments: SplitSegment[] = SOURCES.map((label, i) => ({
    id: label.toLowerCase(),
    label,
    value: period.values[i]!,
  }));
  return (
    <div
      data-accent="blue"
      className="grid min-h-full w-full place-items-center bg-[color-mix(in_oklab,var(--foreground)_1%,var(--surface))] py-8 text-foreground"
    >
      <div className="mx-auto grid w-full max-w-[768px] gap-5 px-6">
        <div
          role="group"
          aria-label="Period"
          className="flex w-fit rounded-[14px] border border-border bg-surface-muted"
        >
          <div className="flex gap-0.5 p-[3px]">
            {PERIODS.map((option) => {
              const active = periodId === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPeriodId(option.id)}
                  className={`relative h-[30px] cursor-pointer rounded-[10px] px-3 text-[13px] font-medium leading-[1.45] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    active
                      ? "text-accent dark:text-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="split-bar-period"
                      transition={{ type: "spring", stiffness: 440, damping: 34, mass: 0.95 }}
                      className="absolute inset-0 rounded-[10px] border border-border bg-surface"
                    />
                  ) : null}
                  <span className="relative">
                    <bdi dir="ltr">{option.label}</bdi>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <SplitBar title="Traffic by source" segments={segments} unit="sessions" />
      </div>
    </div>
  );
}
