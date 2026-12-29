import { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  FunnelChart,
  type FunnelSegment,
  type FunnelStage,
} from "../../components/arsh/components/funnel-chart";

const SEGMENTS: FunnelSegment[] = [
  { key: "mobile", label: "Mobile" },
  { key: "desktop", label: "Desktop" },
];

const STAGES: FunnelStage[] = [
  { key: "visits", label: "Visits", values: { mobile: 68420, desktop: 31580 } },
  { key: "product", label: "Product views", values: { mobile: 39710, desktop: 21460 } },
  { key: "cart", label: "Cart", values: { mobile: 9140, desktop: 7280 } },
  { key: "checkout", label: "Checkout", values: { mobile: 4310, desktop: 4090 } },
  { key: "orders", label: "Orders", values: { mobile: 1540, desktop: 2050 } },
];

const VIEWS = [
  { key: "total", label: "All" },
  { key: "mobile", label: "Mobile" },
  { key: "desktop", label: "Desktop" },
];

function Segmented(props: {
  value: string;
  onChange: (key: string) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Segment"
      className="flex flex-none rounded-[14px] border border-border bg-surface-muted p-[3px]"
    >
      {VIEWS.map((option) => {
        const active = props.value === option.key;
        return (
          <button
            key={option.key}
            type="button"
            aria-pressed={active}
            onClick={() => props.onChange(option.key)}
            className={`relative h-[30px] cursor-pointer rounded-[10px] px-3 text-[13px] font-medium leading-[1.45] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              active ? "text-accent dark:text-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]" : "text-muted hover:text-foreground"
            }`}
          >
            {active ? (
              <motion.span
                layoutId="funnel-seg"
                transition={{ type: "spring", stiffness: 440, damping: 34, mass: 0.95 }}
                className="absolute inset-0 rounded-[10px] border border-border bg-surface"
              />
            ) : null}
            <span className="relative">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function Switch(props: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={props.checked}
      onClick={() => props.onChange(!props.checked)}
      className="flex h-[38px] cursor-pointer items-center gap-3 text-[13px] leading-[1.45] text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span
        className={`flex h-6 w-[42px] flex-none items-center rounded-full p-[3px] transition-colors duration-200 ${
          props.checked
            ? "bg-accent dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]"
            : "bg-control-track"
        }`}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 520, damping: 36, mass: 0.9 }}
          className={`h-[18px] w-[18px] rounded-full bg-control-thumb shadow-[0_0_0_0.5px_oklch(0%_0_0/0.07),0_1px_3px_oklch(0%_0_0/0.14)] ${
            props.checked ? "ms-auto" : ""
          }`}
        />
      </span>
      {props.label}
    </button>
  );
}

export function FunnelChartDemo() {
  const [view, setView] = useState("total");
  const [split, setSplit] = useState(false);
  const [flow, setFlow] = useState(true);
  const conversion = useMemo(() => {
    const first = STAGES[0];
    const last = STAGES[STAGES.length - 1];
    const pick = (stage?: FunnelStage) =>
      view === "total" || view === "split"
        ? SEGMENTS.reduce((sum, seg) => sum + (stage?.values?.[seg.key] ?? 0), 0)
        : (stage?.values?.[view] ?? 0);
    const pct = (pick(last) / Math.max(1, pick(first))) * 100;
    return `${pct >= 10 ? Math.round(pct) : pct.toFixed(1)}% conversion`;
  }, [view]);
  const chartView = split && view === "total" ? "split" : view;
  return (
    <div className="grid min-h-full w-full place-items-center bg-[color-mix(in_oklab,var(--foreground)_1%,var(--surface))] p-5 text-foreground sm:p-8">
      <section className="w-full max-w-[720px] p-0 sm:rounded-[24px] sm:border sm:border-border sm:bg-surface sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
          <div>
            <h3 className="font-display text-sm font-medium leading-[15px] tracking-[-0.42px]">
              Checkout funnel
            </h3>
            <p className="text-[13px] leading-[1.45] text-muted">
              <bdi>{conversion}</bdi>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Segmented
              value={view}
              onChange={(key) => {
                setView(key);
                if (key !== "total") setSplit(false);
              }}
            />
            <div className="flex items-center gap-4">
              <Switch
                label="Split"
                checked={split}
                onChange={(checked) => {
                  setSplit(checked);
                  if (checked) setView("total");
                }}
              />
              <Switch label="Flow" checked={flow} onChange={setFlow} />
            </div>
          </div>
        </div>
        <div className="mt-5">
          <FunnelChart
            stages={STAGES}
            segments={SEGMENTS}
            view={chartView}
            flow={flow}
            label="Checkout funnel, last 30 days"
            unit="sessions"
          />
        </div>
      </section>
    </div>
  );
}
