"use client";

import { useId, useMemo, useState } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { SAMPLE_PERIODS, type MrrPeriod } from "./data";
import { fmtAmount, fmtUsd, movementAria, type MrrUnit } from "./geometry";
import { MrrChart } from "./chart";
import { MrrPanel } from "./panel";
import { Counter, Segmented, Swap } from "./parts";
import { cn } from "./cn";

export interface MrrWaterfallProps {
  periods?: MrrPeriod[];
  title?: string;
  defaultPeriodId?: string;
  defaultMovementIndex?: number;
  className?: string;
}

const ROOT_VARS = [
  "[--mrr-line:var(--border)]",
  "[--mrr-track:color-mix(in_oklab,var(--surface-muted)_72%,var(--border-subtle))]",
  "dark:[--mrr-track:var(--surface-raised)]",
  "[--mrr-pill:var(--surface)] dark:[--mrr-pill:var(--background)]",
  "[--mrr-muted:oklch(from_var(--text-muted)_calc(l_-_0.07)_c_h)]",
  "dark:[--mrr-muted:oklch(from_var(--text-muted)_calc(l_+_0.03)_c_h)]",
  "[--mrr-accent:var(--accent)] dark:[--mrr-accent:oklch(from_var(--accent)_calc(l_+_0.05)_c_h)]",
  "[--mrr-accent-ink:var(--accent)] dark:[--mrr-accent-ink:oklch(from_var(--accent)_calc(l_+_0.17)_c_h)]",
  "[--mrr-pos:oklch(from_var(--success)_calc(l_+_0.02)_calc(c_+_0.045)_calc(h_-_12))]",
  "dark:[--mrr-pos:oklch(from_var(--success)_calc(l_-_0.01)_calc(c_+_0.035)_calc(h_-_12))]",
  "[--mrr-neg:oklch(from_var(--danger)_calc(l_+_0.01)_calc(c_+_0.03)_calc(h_+_15))]",
  "[--mrr-link:oklch(from_var(--border)_calc(l_-_0.06)_c_h)] dark:[--mrr-link:var(--border-strong)]",
  "[--mrr-share:color-mix(in_oklab,var(--surface-muted)_78%,var(--border-subtle))]",
  "dark:[--mrr-share:var(--surface-muted)]",
].join(" ");

export function MrrWaterfall({
  periods = SAMPLE_PERIODS,
  title = "MRR movement",
  defaultPeriodId,
  defaultMovementIndex = 1,
  className,
}: MrrWaterfallProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [periodId, setPeriodId] = useState(
    defaultPeriodId ?? periods[periods.length - 1]?.id,
  );
  const [unit, setUnit] = useState<MrrUnit>("usd");
  const [selected, setSelected] = useState(defaultMovementIndex);
  const [preview, setPreview] = useState<number | null>(null);

  const period = useMemo(
    () => periods.find((p) => p.id === periodId) ?? periods[0] ?? SAMPLE_PERIODS[SAMPLE_PERIODS.length - 1]!,
    [periods, periodId],
  );
  const start = period.movements[0]?.amount ?? 0;
  const end = period.movements[period.movements.length - 1]?.amount ?? 0;
  const delta = end - start;
  const deltaPct = (delta / start) * 100;
  const shown = period.movements[preview ?? selected] ?? period.movements[0]!;
  const DeltaIcon = delta >= 0 ? TrendingUp : TrendingDown;

  const stats: [string, string][] = [
    ["Net revenue retention", `${period.stats.nrr.toFixed(1)}%`],
    ["Quick ratio", period.stats.quickRatio.toFixed(2)],
    ["Logo churn", `${period.stats.logoChurn.toFixed(1)}%`],
  ];

  return (
    <section
      aria-label={title}
      className={cn(
        "@container rounded-[24px] border border-[color:var(--mrr-line)] bg-surface p-5 font-sans",
        ROOT_VARS,
        className,
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <h2 className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.45px] text-foreground">
            <bdi dir="auto">{title}</bdi>
          </h2>
          <p className="mt-1 text-[12px] leading-[17.4px] text-[color:var(--mrr-muted)]">
            <Swap text={period.range} />
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            label="Period"
            layoutId={`mrr-period-${uid}`}
            value={period.id}
            onChange={(id) => { setPeriodId(id); setPreview(null); }}
            options={periods.map((p) => ({ value: p.id, label: p.label }))}
          />
          <Segmented
            label="Unit"
            layoutId={`mrr-unit-${uid}`}
            value={unit}
            onChange={setUnit}
            options={[
              { value: "usd" as MrrUnit, label: "USD" },
              { value: "percent" as MrrUnit, label: "% of start" },
            ]}
          />
        </div>
      </header>

      <div className="mt-2.5 flex flex-col gap-4 @[600px]:mt-5 @[600px]:flex-row @[600px]:items-start">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] leading-[18.85px] text-secondary">
            <Swap text={period.headline} />
          </p>
          <Counter
            text={fmtUsd(end)}
            className="text-[20px] leading-[26px] font-medium tracking-[-0.1px] text-foreground"
          />
          <p className="flex items-center gap-1.5 text-[12px] leading-[17.4px]">
            <DeltaIcon
              size={16}
              strokeWidth={1.5}
              aria-hidden="true"
              className={delta >= 0 ? "text-[color:var(--mrr-pos)]" : "text-[color:var(--mrr-neg)]"}
            />
            <Counter
              text={fmtUsd(delta, true)}
              className={cn("font-medium", delta >= 0 ? "text-[color:var(--mrr-pos)]" : "text-[color:var(--mrr-neg)]")}
            />
            <Counter
              text={`${deltaPct < 0 ? "−" : "+"}${Math.abs(deltaPct).toFixed(1)}%`}
              className={cn("ms-0.5 font-medium", delta >= 0 ? "text-[color:var(--mrr-pos)]" : "text-[color:var(--mrr-neg)]")}
            />
            <span className="ms-0.5 text-[color:var(--mrr-muted)]">
              <Swap text={period.since} />
            </span>
          </p>
        </div>

        <dl className="grid grid-cols-3 @[600px]:mt-[27px] @[600px]:w-[349px] @[600px]:flex-none @[600px]:grid-cols-[143px_102px_1fr]">
          {stats.map(([label, value], i) => (
            <div
              key={label}
              className={cn(
                i > 0 && "border-s border-[color:var(--mrr-line)] ps-3 @[600px]:ps-5",
              )}
            >
              <dt className="text-[12px] leading-[17.4px] font-medium text-secondary">
                <bdi dir="auto">{label}</bdi>
              </dt>
              <dd className="text-[14px] leading-[18.2px] @[600px]:text-[15px] @[600px]:leading-[19.5px]">
                <Counter
                  text={value}
                  className="text-[14px] leading-[18.2px] font-medium text-foreground @[600px]:text-[15px] @[600px]:leading-[19.5px]"
                />
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-[15px] grid gap-4 @[600px]:mt-[22px] @[800px]:grid-cols-[minmax(0,1fr)_320px] @[800px]:items-start">
        <MrrChart
          period={period}
          unit={unit}
          selected={selected}
          onSelect={(i) => { setSelected(i); setPreview(null); }}
          onPreview={setPreview}
        />
        <MrrPanel movement={shown} unit={unit} start={start} />
      </div>

      <p aria-live="polite" className="sr-only">
        {movementAria(period.movements[selected] ?? shown, unit, start)}
      </p>

      <div className="sr-only">
        <table>
        <caption>{`MRR movement, ${period.label} 2025`}</caption>
        <thead>
          <tr>
            <th scope="col">Movement</th>
            <th scope="col">Amount</th>
            <th scope="col">Share of starting MRR</th>
            <th scope="col">Accounts</th>
          </tr>
        </thead>
        <tbody>
          {period.movements.map((m) => (
            <tr key={m.id}>
              <th scope="row">{m.title}</th>
              <td>{fmtAmount(m.amount, "usd", start, m.kind === "gain" || m.kind === "loss")}</td>
              <td>{`${Math.abs((m.amount / start) * 100).toFixed(1)} %`}</td>
              <td>{m.accounts.toLocaleString("en-US")}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </section>
  );
}
