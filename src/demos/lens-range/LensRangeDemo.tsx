import { useState } from "react";
import { motion } from "motion/react";
import { LensRange } from "../../components/arsh/components/lens-range";

const PRESETS = [
  { value: 62_000, label: "Entry" },
  { value: 82_000, label: "Median" },
  { value: 104_000, label: "Top quarter" },
];

/** Normal CDF approximation for the offer distribution (median €82k). */
function offerShare([lo, hi]: [number, number]) {
  const cdf = (v: number) => {
    const z = (v - 82_000) / 17_000;
    return 0.5 * (1 + Math.tanh(z * 0.7978845608 * (1 + 0.044715 * z * z)));
  };
  return Math.round((cdf(hi) - cdf(lo)) * 100);
}

/**
 * Reference scene: a salary-band card for a Berlin product designer role,
 * with a Yearly / Monthly toggle that reformats the bubbles and a footer
 * estimating how many offers the band includes.
 */
export function LensRangeDemo() {
  const [band, setBand] = useState<[number, number]>([74_000, 96_000]);
  const [monthly, setMonthly] = useState(false);
  const format = monthly
    ? (v: number) => `€${(v / 12_000).toFixed(1)}k`
    : (v: number) => `€${Math.round(v / 1000)}k`;

  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full items-center justify-center px-6 py-2 sm:p-8"
    >
      <div className="w-full max-w-[480px] px-[18px] pb-[18px] pt-5 text-foreground sm:rounded-3xl sm:border sm:border-border sm:bg-surface">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
          <div className="ps-1">
            <h3 className="font-[family-name:var(--font-display)] text-[15px] font-medium leading-[1.1] tracking-tight">
              Senior product designer
            </h3>
            <span className="block text-[13px] leading-[1.45] text-[light-dark(oklch(from_var(--foreground)_52%_0_0),oklch(from_var(--foreground)_67%_0_0))]">
              Berlin, full time
            </span>
          </div>
          <div
            role="group"
            aria-label="Show salary"
            className="flex h-9 items-center rounded-full bg-surface-muted p-[3px]"
          >
            {[
              { label: "Yearly", active: !monthly },
              { label: "Monthly", active: monthly },
            ].map((option) => (
              <button
                key={option.label}
                type="button"
                aria-pressed={option.active}
                onClick={() => setMonthly(option.label === "Monthly")}
                className={`relative h-[30px] rounded-full px-3 text-[13px] leading-none outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent ${
                  option.active
                    ? "text-accent dark:text-[oklch(from_var(--accent)_calc(max(l,min(l+0.17,0.72)))_c_h)]"
                    : "text-[light-dark(oklch(from_var(--foreground)_44%_0_0),oklch(from_var(--foreground)_77%_0_0))] hover:text-foreground"
                }`}
              >
                {option.active && (
                  <motion.span
                    layoutId="lens-range-period"
                    className="absolute inset-0 rounded-full bg-surface shadow-[0_1px_2px_oklch(0%_0_0/0.04),0_0_0_1px_var(--border)]"
                    transition={{ type: "spring", stiffness: 520, damping: 38 }}
                  />
                )}
                <span className="relative">{option.label}</span>
              </button>
            ))}
          </div>
        </div>
        <LensRange
          className="mt-[18px]"
          label="Salary range"
          min={40_000}
          max={160_000}
          step={1000}
          value={band}
          onValueChange={setBand}
          presets={PRESETS}
          format={format}
          thumbLabels={["Minimum salary", "Maximum salary"]}
        />
        <p className="mt-[18px] pt-3 text-[13px] leading-[1.45] text-[light-dark(oklch(from_var(--foreground)_44%_0_0),oklch(from_var(--foreground)_77%_0_0))] sm:border-t sm:border-border-subtle">
          Includes{" "}
          <span className="font-medium text-foreground">
            <bdi dir="ltr">{offerShare(band)}%</bdi>
          </span>{" "}
          of offers
        </p>
      </div>
    </div>
  );
}
