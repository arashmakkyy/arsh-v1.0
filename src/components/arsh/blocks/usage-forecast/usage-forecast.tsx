import { useMemo, useState } from "react";
import { Chart } from "./chart";
import { Kpis, Legend, Rules, Segmented } from "./parts";
import type { AlertRule, Kpi } from "./parts";
import type { MetricId } from "./usage-data";
import {
  ALERT_THRESHOLDS,
  METRICS,
  PERIOD_DAYS,
  TODAY,
  crossingDay,
  formatValue,
  reachedDay,
  series,
} from "./usage-data";

export interface UsageForecastProps {
  className?: string;
}

export function UsageForecast({ className = "" }: UsageForecastProps) {
  const [metricId, setMetricId] = useState<MetricId>("api");
  const [budgets, setBudgets] = useState<Record<MetricId, number>>({
    api: METRICS[0]!.budget,
    storage: METRICS[1]!.budget,
    seats: METRICS[2]!.budget,
  });
  const [alertsOn, setAlertsOn] = useState<Record<number, boolean>>({
    50: false,
    80: true,
    100: true,
  });

  const metric = METRICS.find((entry) => entry.id === metricId)!;
  const budget = budgets[metricId];
  const used = metric.actual[TODAY - 1]!;
  const projected = metric.forecast[metric.forecast.length - 1]!;
  const values = series(metric);
  const startValue = metric.id === "api" ? 0 : metric.actual[0]!;
  const crossDay = reachedDay(values, budget);
  const alreadyOver = used >= budget;
  const cost = Math.max(0, projected - budget) * metric.rate;

  const story = useMemo(() => {
    if (alreadyOver && crossDay !== null) {
      const over = Math.round((used / budget) * 100) - 100;
      return {
        headline: `Budget reached on Sep ${crossDay}`,
        detail: `Usage is ${over}% over today and heading for ${formatValue(metric, projected)}${metric.unit} by Sep 30.`,
      };
    }
    if (crossDay !== null) {
      const hiCross = crossingDay([...metric.actual, ...metric.bandHi], budget, startValue);
      const loCross = crossingDay([...metric.actual, ...metric.bandLo], budget, startValue);
      const likely =
        hiCross !== null && loCross !== null
          ? `likely Sep ${Math.ceil(hiCross)} to Sep ${Math.ceil(loCross)}`
          : hiCross !== null
            ? `likely Sep ${Math.ceil(hiCross)} or later`
            : "likely late in the period";
      return {
        headline: `Projected to reach budget on Sep ${crossDay}`,
        detail: `${PERIOD_DAYS - crossDay} days before renewal, ${likely}.`,
      };
    }
    const busyDay = reachedDay([...metric.actual, ...metric.bandHi], budget);
    return {
      headline: "On track to stay under budget",
      detail:
        `Heading for ${formatValue(metric, projected)}${metric.unit} by Sep 30, ${Math.round((projected / budget) * 100)}% of budget.` +
        (busyDay !== null ? ` A busy week could cross it on Sep ${busyDay}.` : ""),
    };
  }, [alreadyOver, budget, crossDay, metric, projected, startValue, used]);

  const kpis: Kpi[] = [
    {
      label: "Used so far",
      value: used,
      format: (v) => formatValue(metric, v),
      unit: metric.unit,
      foot: `${Math.round((used / budget) * 100)}% of budget`,
    },
    {
      label: "Projected by Sep 30",
      value: projected,
      format: (v) => formatValue(metric, v),
      unit: metric.unit,
      foot: `Likely ${formatValue(metric, metric.bandLo[metric.bandLo.length - 1]!)}–${formatValue(metric, metric.bandHi[metric.bandHi.length - 1]!)}${metric.unit}`,
    },
    {
      label: "Cost above budget",
      value: cost,
      format: (v) => `$${Math.round(v).toLocaleString("en-US")}`,
      foot: cost > 0 ? metric.rateLabel : "Within budget",
      danger: cost > 0,
    },
  ];

  const rules: AlertRule[] = ALERT_THRESHOLDS.map((threshold) => {
    const target = (budget * threshold) / 100;
    const reachedActual = reachedDay(metric.actual, target);
    const reachedSeries = reachedDay(values, target);
    const when =
      metric.actual[0]! >= target
        ? "Since Sep 1"
        : reachedActual !== null
          ? `Reached Sep ${reachedActual}`
          : reachedSeries !== null
            ? `Expected Sep ${reachedSeries}`
            : "Not expected";
    return { threshold, on: alertsOn[threshold]!, when, status: when.toLowerCase() };
  });

  const summary = `${metric.label} this billing period: ${formatValue(metric, used)}${metric.unit} used through Sep ${TODAY}, forecast ${formatValue(metric, projected)}${metric.unit} by Sep 30 against a ${budget.toFixed(1)}${metric.unit} budget. ${story.headline}.`;

  return (
    <section
      aria-label="Usage forecast"
      className={`@container rounded-[24px] border border-border bg-surface text-[13px] leading-[18.85px] tracking-[-0.065px] text-foreground [--uf-accent:var(--accent)] [--uf-danger:oklch(from_var(--danger)_calc(l_+_0.01)_calc(c_+_0.03)_calc(h_+_15))] [--uf-label:color-mix(in_oklab,var(--foreground)_66%,var(--surface))] [--uf-muted:color-mix(in_oklab,var(--foreground)_56.5%,var(--surface))] [--uf-baseline:color-mix(in_oklab,var(--foreground)_12%,var(--surface))] [--uf-highlight:color-mix(in_oklab,var(--accent)_8%,var(--surface))] [--uf-highlight-border:color-mix(in_oklab,var(--accent)_24%,var(--surface))] [--uf-danger-border:color-mix(in_oklab,var(--uf-danger)_45%,var(--surface))] [--uf-handle-border:color-mix(in_oklab,var(--foreground)_14%,var(--surface))] dark:[--uf-accent:oklch(from_var(--accent)_calc(min(l_+_0.17,0.82))_calc(c_-_0.01)_h)] dark:[--uf-label:color-mix(in_oklab,var(--foreground)_74%,var(--surface))] dark:[--uf-muted:color-mix(in_oklab,var(--foreground)_61%,var(--surface))] dark:[--uf-highlight:color-mix(in_oklab,var(--accent)_10%,var(--surface))] ${className}`}
    >
      <div className="flex flex-col gap-5 px-5 pt-4 pb-5 @max-[560px]:gap-4 @max-[560px]:p-4">
        <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className="flex flex-col gap-[2px]">
            <h2 className="font-[family-name:var(--font-display)] text-[14px] leading-[15.4px] font-medium tracking-[-0.42px]">
              Usage forecast
            </h2>
            <p className="text-(--uf-muted)">
              <bdi dir="ltr">Northwind Labs · Scale plan · Renews Oct 1</bdi>
            </p>
          </div>
          <Segmented active={metricId} onChange={setMetricId} />
        </header>

        <div className="flex flex-col gap-1 @max-[560px]:min-h-[68px]">
          <p className="text-[15px] leading-[20.3px] font-medium tracking-[-0.075px]">
            <bdi dir="ltr">{story.headline}</bdi>
          </p>
          <p className="leading-[19.7px] text-(--uf-label) @max-[560px]:tracking-[-0.2px]">
            <bdi dir="ltr">{story.detail}</bdi>
          </p>
          <p aria-live="polite" className="sr-only">
            {metric.label}: {story.headline}. {story.detail}
          </p>
        </div>

        <Kpis items={kpis} />

        <div className="-mt-1">
          <Chart
            metric={metric}
            budget={budget}
            alertsOn={alertsOn}
            summary={summary}
            onBudget={(next) => setBudgets((prev) => ({ ...prev, [metricId]: next }))}
          />
        </div>

        <footer className="flex flex-col gap-3 border-t border-border-subtle pt-3">
          <Rules
            rules={rules}
            onToggle={(threshold) =>
              setAlertsOn((prev) => ({ ...prev, [threshold]: !prev[threshold] }))
            }
          />
          <Legend />
          <p className="sr-only">Drag the budget line or use the arrow keys.</p>
        </footer>
      </div>

      <div className="sr-only">
        <table>
          <caption>
            {metric.label}, Sep 1 to 30, 2026
          </caption>
          <thead>
            <tr>
              <th>Date</th>
              <th>Reading</th>
              <th>Likely range</th>
            </tr>
          </thead>
          <tbody>
            {values.map((value, index) => (
              <tr key={index}>
                <th>
                  Sep {index + 1}
                  {index >= TODAY ? " (forecast)" : ""}
                </th>
                <td>
                  {formatValue(metric, value)}
                  {metric.unit}
                </td>
                <td>
                  {index >= TODAY
                    ? `${formatValue(metric, metric.bandLo[index - TODAY]!)} to ${formatValue(metric, metric.bandHi[index - TODAY]!)}${metric.unit}`
                    : "Measured"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
