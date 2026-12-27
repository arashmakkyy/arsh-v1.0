import { useState } from "react";
import { motion } from "motion/react";
import { Beeswarm, type BeeswarmDatum, type BeeswarmMetric } from "../../components/arsh/components/beeswarm";
import { CUSTOMERS } from "./data";

const METRICS: BeeswarmMetric[] = [
  {
    key: "mrr",
    label: "MRR",
    scale: "log",
    format: (v) => `$${v.toLocaleString()}`,
    formatTick: (v) => (v >= 1000 ? `$${v / 1000}K` : `$${v}`),
  },
  { key: "seats", label: "Seats", scale: "log" },
  { key: "months", label: "Months" },
];
const CATEGORIES = [
  { key: "self-serve", label: "Self-serve" },
  { key: "mid-market", label: "Mid-market" },
  { key: "enterprise", label: "Enterprise" },
];
const money = (items: BeeswarmDatum[]) => {
  const total = items.reduce((sum, d) => sum + (d.values.mrr ?? 0), 0);
  return total >= 1000 ? `$${(total / 1000).toFixed(1)}K` : `$${total.toLocaleString()}`;
};

function Segmented(props: {
  options: Array<{ key: string; label: string }>;
  value: string;
  onChange: (key: string) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={props.label}
      className="flex flex-none rounded-[14px] border border-border bg-surface-muted p-[3px]"
    >
      <div className="flex gap-0.5">
        {props.options.map((option) => {
          const active = props.value === option.key;
          return (
            <button
              key={option.key}
              type="button"
              aria-pressed={active}
              onClick={() => props.onChange(option.key)}
              className={`relative h-[30px] cursor-pointer rounded-[10px] px-3 text-[13px] font-medium leading-[1.45] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                active ? "text-accent" : "text-muted hover:text-foreground"
              }`}
            >
              {active ? (
                <motion.span
                  layoutId={`beeswarm-seg-${props.label}`}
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
  );
}

export function BeeswarmDemo() {
  const [metric, setMetric] = useState("mrr");
  const [group, setGroup] = useState("all");
  return (
    <div className="grid min-h-full w-full place-items-center bg-[color-mix(in_oklab,var(--foreground)_1%,var(--surface))] p-5 text-foreground sm:p-8">
      <section className="grid w-full max-w-[720px] gap-[18px] p-5 sm:rounded-[24px] sm:border sm:border-border sm:bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-medium leading-[15px]">Customers</h3>
          <div className="flex flex-wrap gap-2">
            <Segmented
              label="Metric"
              value={metric}
              onChange={setMetric}
              options={[
                { key: "mrr", label: "MRR" },
                { key: "seats", label: "Seats" },
                { key: "months", label: "Tenure" },
              ]}
            />
            <Segmented
              label="Rows"
              value={group}
              onChange={setGroup}
              options={[
                { key: "all", label: "All" },
                { key: "plan", label: "Plan" },
                { key: "region", label: "Region" },
              ]}
            />
          </div>
        </div>
        <Beeswarm
          data={CUSTOMERS}
          metrics={METRICS}
          metric={metric}
          categories={CATEGORIES}
          groupBy={group === "all" ? null : group}
          groupOrder={{
            plan: ["Enterprise", "Mid-market", "Self-serve"],
            region: ["North America", "Europe", "Asia Pacific"],
          }}
          label={`Customers by ${METRICS.find((m) => m.key === metric)?.label ?? metric}`}
          height={260}
          summarize={(items, brushed) =>
            brushed
              ? `${items.length} selected, ${money(items)} MRR`
              : `${items.length} customers, ${money(items)} MRR`
          }
        />
      </section>
    </div>
  );
}
