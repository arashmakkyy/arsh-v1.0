import type { SpendAlertLabels, SpendAlertSettings, SpendPeriod } from "./types";

export type Tone = "success" | "warning" | "danger";

export interface Derived {
  forecast: number;
  thresholdAmount: number;
  spendPct: number;
  forecastPct: number;
  usedPct: number;
  tone: Tone;
  status: string;
  crossing: string | null;
}

export function money(value: number, currency: string, cents = false): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  }).format(value);
}

export function grouped(value: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}

export function clampThreshold(value: number): number {
  return Math.min(100, Math.max(10, Math.round(value)));
}

export function derive(
  settings: SpendAlertSettings,
  spend: number,
  forecastProp: number | undefined,
  period: SpendPeriod,
  labels: SpendAlertLabels,
): Derived {
  const { budget, threshold } = settings;
  const forecast = forecastProp ?? (period.day > 0 ? (spend / period.day) * period.days : spend);
  const thresholdAmount = (budget * threshold) / 100;
  const pct = (v: number) => (budget > 0 ? (v / budget) * 100 : 0);
  let crossing: string | null = null;
  if (spend > 0 && period.day > 0) {
    const perDay = spend / period.day;
    const day = Math.ceil(thresholdAmount / perDay);
    if (day >= 1 && day <= period.days) crossing = `${period.short} ${day}`;
  }
  let tone: Tone = "success";
  let status = labels.onTrack;
  if (budget > 0 && spend >= budget) {
    tone = "danger";
    status = labels.overBudget;
  } else if (spend >= thresholdAmount && thresholdAmount > 0) {
    tone = "warning";
    status = labels.thresholdPassed;
  } else if (forecast >= thresholdAmount && thresholdAmount > 0) {
    tone = "warning";
    status = crossing ? fill(labels.forecastCrosses, { date: crossing }) : labels.thresholdPassed;
  }
  return {
    forecast,
    thresholdAmount,
    spendPct: pct(spend),
    forecastPct: pct(forecast),
    usedPct: Math.round(pct(spend)),
    tone,
    status,
    crossing,
  };
}

export function sameSettings(a: SpendAlertSettings, b: SpendAlertSettings): boolean {
  return (
    a.budget === b.budget &&
    a.threshold === b.threshold &&
    a.hardStop === b.hardStop &&
    a.channels.email === b.channels.email &&
    a.channels.slack === b.channels.slack &&
    a.channels.pagerduty === b.channels.pagerduty
  );
}
