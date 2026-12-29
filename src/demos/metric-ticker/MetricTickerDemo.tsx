import { Pause, Play } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  MetricTicker,
  type TickerMetric,
} from "../../components/arsh/components/metric-ticker";

interface Seed {
  id: string;
  label: string;
  value: number;
  low: number;
  high: number;
  step: number;
  decimals: number;
  format?: Intl.NumberFormatOptions;
  delta?: "percent" | "absolute";
  positive?: "up" | "down";
  caption: string;
  history: number[];
}

const SEEDS: Seed[] = [
  { id: "mrr", label: "Recurring revenue", value: 84210, low: 80000, high: 84210, step: 150, decimals: 0, format: { style: "currency", currency: "USD", maximumFractionDigits: 0 }, caption: "Last 24 updates, today", history: [80120, 80000, 80060, 80000, 80420, 80310, 80680, 80520, 80940, 81120, 80980, 81460, 81320, 81890, 82140, 82010, 82560, 82980, 82840, 83320, 83680, 83540, 83960, 84210] },
  { id: "active", label: "Active now", value: 1284, low: 1134, high: 1284, step: 14, decimals: 0, caption: "Signed in users, last 24 updates", history: [1158, 1186, 1169, 1204, 1172, 1196, 1181, 1228, 1212, 1246, 1198, 1164, 1134, 1159, 1188, 1176, 1219, 1252, 1284, 1267, 1279, 1261, 1274, 1284] },
  { id: "conversion", label: "Trial conversion", value: 0.184, low: 0.16, high: 0.184, step: 0.002, decimals: 3, format: { style: "percent", maximumFractionDigits: 1 }, delta: "absolute", caption: "Rolling 7 days", history: [0.16, 0.165, 0.161, 0.168, 0.164, 0.171, 0.167, 0.173, 0.169, 0.175, 0.171, 0.177, 0.174, 0.179, 0.176, 0.181, 0.178, 0.182, 0.179, 0.183, 0.18, 0.182, 0.181, 0.184] },
  { id: "latency", label: "API p95", value: 212, low: 186, high: 212, step: 5, decimals: 0, format: { style: "unit", unit: "millisecond" }, delta: "absolute", positive: "down", caption: "p95 across regions", history: [186, 197, 191, 202, 195, 205, 198, 207, 200, 209, 203, 211, 205, 212, 206, 210, 204, 209, 203, 208, 205, 210, 207, 212] },
  { id: "orders", label: "Orders per minute", value: 342, low: 304, high: 354, step: 12, decimals: 0, caption: "Checkout, all stores", history: [304, 318, 309, 326, 315, 332, 320, 338, 327, 344, 333, 350, 339, 354, 342, 348, 336, 345, 334, 343, 337, 346, 340, 342] },
  { id: "errors", label: "Error rate", value: 0.0031, low: 0.0019, high: 0.0035, step: 0.0003, decimals: 4, format: { style: "percent", maximumFractionDigits: 2 }, delta: "absolute", positive: "down", caption: "5xx responses", history: [0.002, 0.0026, 0.0021, 0.0029, 0.0023, 0.0031, 0.0025, 0.0033, 0.0027, 0.0035, 0.0029, 0.0032, 0.0026, 0.003, 0.0024, 0.0029, 0.0022, 0.0027, 0.0019, 0.0025, 0.0023, 0.0029, 0.0027, 0.0031] },
  { id: "churn", label: "Logo churn", value: 0.0184, low: 0.0181, high: 0.0194, step: 0.0003, decimals: 4, format: { style: "percent", maximumFractionDigits: 2 }, delta: "absolute", positive: "down", caption: "Trailing 30 days", history: [0.0182, 0.0188, 0.0183, 0.019, 0.0185, 0.0192, 0.0186, 0.0194, 0.0188, 0.0191, 0.0185, 0.0189, 0.0183, 0.0187, 0.0181, 0.0186, 0.0182, 0.0188, 0.0184, 0.0189, 0.0183, 0.0187, 0.0182, 0.0184] },
];

/**
 * Scripted opening ticks: the demo lands on the same ticked state every
 * load (delta pills on every metric), then free-runs on the wave below.
 */
const TICKS: number[][] = [
  [84060, 1270, 0.182, 217, 330, 0.0034, 0.018],
  [84060, 1270, 0.182, 217, 330, 0.0032, 0.0179],
  [84300, 1240, 0.178, 217, 321, 0.0033, 0.018],
  [84270, 1189, 0.179, 215, 310, 0.0033, 0.0187],
  [84610, 1198, 0.181, 211, 313, 0.0031, 0.0185],
];

export function MetricTickerDemo() {
  const [paused, setPaused] = useState(false);
  const [values, setValues] = useState(() => SEEDS.map((seed) => seed.value));
  const [histories, setHistories] = useState(() =>
    SEEDS.map((seed) => seed.history),
  );
  const tick = useRef(0);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      tick.current += 1;
      setValues((current) => {
        const scripted = TICKS[tick.current - 1];
        const next = scripted ?? current.map((value, index) => {
          const seed = SEEDS[index];
          if (!seed || (tick.current + index) % 4 === 3) return value;
          const wave = Math.sin(tick.current * 1.7 + index * 2.3);
          const moved = value + Math.round(wave * 2) * (seed.step / 2);
          const bounded = Math.min(
            Math.max(moved, seed.low - seed.step * 2),
            seed.high + seed.step * 2,
          );
          return Number(bounded.toFixed(seed.decimals));
        });
        setHistories((existing) =>
          existing.map((history, index) =>
            [...history, next[index] ?? 0].slice(-24),
          ),
        );
        return next;
      });
    }, 1500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const metrics = useMemo<TickerMetric[]>(
    () =>
      SEEDS.map((seed, index) => ({
        id: seed.id,
        label: seed.label,
        value: values[index] ?? seed.value,
        format: seed.format,
        delta: seed.delta,
        positive: seed.positive,
        caption: seed.caption,
        history: histories[index],
      })),
    [values, histories],
  );

  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-3 px-6 pb-44 min-[420px]:px-2">
      <div className="flex h-11 items-center justify-between gap-3 min-[420px]:h-8">
        <p className="text-sm font-medium text-foreground">Product health</p>
        <button
          type="button"
          onClick={() => setPaused((current) => !current)}
          className="inline-flex h-11 w-[100px] items-center justify-center gap-2 rounded-[13px] border border-border bg-background px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-surface-muted min-[420px]:h-8"
        >
          {paused ? <Play size={16} strokeWidth={1.5} /> : <Pause size={16} strokeWidth={1.5} />}
          {paused ? "Resume" : "Pause"}
        </button>
      </div>
        <MetricTicker metrics={metrics} label="Product health metrics" />
      </div>
    </div>
  );
}
