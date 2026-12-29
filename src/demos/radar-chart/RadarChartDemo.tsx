import { useState } from "react";
import { motion } from "motion/react";
import { RadarChart } from "../../components/arsh/components/radar-chart";
import type { RadarAxis, RadarSeries } from "../../components/arsh/components/radar-chart";

const AXES: RadarAxis[] = [
  { key: "talent", label: "Talent pool" },
  { key: "afford", label: "Affordability" },
  { key: "transit", label: "Transit" },
  { key: "timezone", label: "Time zone fit" },
  { key: "life", label: "Quality of life" },
  { key: "tax", label: "Tax climate" },
];

const LISBON: RadarSeries = {
  key: "lisbon",
  label: "Lisbon",
  values: { talent: 64, afford: 78, transit: 71, timezone: 88, life: 86, tax: 66 },
};

const RIVALS: RadarSeries[] = [
  {
    key: "berlin",
    label: "Berlin",
    values: { talent: 86, afford: 58, transit: 92, timezone: 80, life: 78, tax: 46 },
  },
  {
    key: "toronto",
    label: "Toronto",
    values: { talent: 81, afford: 42, transit: 64, timezone: 72, life: 82, tax: 55 },
  },
  {
    key: "austin",
    label: "Austin",
    values: { talent: 74, afford: 54, transit: 26, timezone: 60, life: 71, tax: 84 },
  },
];

export function RadarChartDemo() {
  const [rivalKey, setRivalKey] = useState("berlin");
  const rival = RIVALS.find((r) => r.key === rivalKey) ?? RIVALS[0]!;
  return (
    <div
      data-accent="blue"
      className="grid min-h-full w-full place-items-center bg-[color-mix(in_oklab,var(--foreground)_1%,var(--surface))] p-6 text-foreground"
    >
      <section className="grid w-full max-w-[600px] gap-5 px-4 py-[18px] sm:rounded-[24px] sm:border sm:border-border sm:bg-surface sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h3 className="font-display text-sm font-medium leading-[15px]">
            Compare Lisbon with
          </h3>
          <div
            role="group"
            aria-label="Compare with"
            className="flex flex-none rounded-[14px] border border-border bg-surface-muted"
          >
            <div className="flex gap-0.5 p-[3px]">
              {RIVALS.map((option) => {
                const active = rivalKey === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setRivalKey(option.key)}
                    className={`relative h-[30px] cursor-pointer rounded-[10px] px-3 text-[13px] font-medium leading-[1.45] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      active ? "text-accent" : "text-muted hover:text-foreground"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="radar-chart-rival"
                        transition={{ type: "spring", stiffness: 440, damping: 34, mass: 0.95 }}
                        className="absolute inset-0 rounded-[10px] border border-border bg-surface"
                      />
                    ) : null}
                    <span className="relative">{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <RadarChart axes={AXES} series={[LISBON, rival]} label="Office locations" />
      </section>
    </div>
  );
}
