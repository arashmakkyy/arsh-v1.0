import type { ChoroplethMetric, ChoroplethRegion } from "./types";

export interface Bin {
  lo: number;
  hi: number;
  alpha: number;
  negative: boolean;
  count: number;
}

export const SEQ_ALPHA = [0.21, 0.38, 0.56, 0.75, 0.94];
export const POS_ALPHA = [0.25, 0.45, 0.68, 0.9];
export const NEG_ALPHA = [0.86, 0.5];

export function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  const next = sorted[base + 1];
  return next === undefined ? sorted[base]! : sorted[base]! + rest * (next - sorted[base]!);
}

export function round2Sig(value: number): number {
  if (value === 0) return 0;
  const digits = Math.ceil(Math.log10(Math.abs(value)));
  const power = 2 - digits;
  const factor = 10 ** power;
  return Math.round(value * factor) / factor;
}

function breaksFor(values: number[], parts: number): number[] {
  const sorted = [...values].sort((a, b) => a - b);
  const out: number[] = [];
  for (let i = 1; i < parts; i++) {
    const b = round2Sig(quantile(sorted, i / parts));
    if (out.length === 0 || b > out[out.length - 1]!) out.push(b);
  }
  return out;
}

export function computeBins(values: Array<number | null>, metric: ChoroplethMetric): Bin[] {
  const present = values.filter((v): v is number => v !== null);
  if (present.length === 0) return [];
  let edges: number[];
  let alphas: number[];
  let negatives: boolean[];
  if (metric.scale === "diverging") {
    const neg = present.filter((v) => v < 0);
    const pos = present.filter((v) => v >= 0);
    const negBreaks = neg.length >= 5 ? breaksFor(neg, 2) : [];
    const posBreaks = pos.length > 0 ? breaksFor(pos, 4) : [];
    edges = [...negBreaks, 0, ...posBreaks.filter((b) => b > 0)];
    const negBins = negBreaks.length + (neg.length > 0 ? 1 : 0);
    alphas = [
      ...(negBins === 2 ? NEG_ALPHA : negBins === 1 ? [NEG_ALPHA[0]!] : []),
      ...POS_ALPHA.slice(0, Math.max(0, edges.length + 1 - negBins)),
    ];
    negatives = alphas.map((_, i) => i < negBins);
    if (neg.length === 0) {
      edges = posBreaks;
      alphas = POS_ALPHA.slice(0, edges.length + 1);
      negatives = alphas.map(() => false);
    }
  } else {
    edges = breaksFor(present, 5);
    alphas = SEQ_ALPHA.slice(0, edges.length + 1);
    negatives = alphas.map(() => false);
  }
  const bins: Bin[] = alphas.map((alpha, i) => ({
    lo: i === 0 ? -Infinity : edges[i - 1]!,
    hi: i === edges.length ? Infinity : edges[i]!,
    alpha,
    negative: negatives[i] ?? false,
    count: 0,
  }));
  for (const v of present) {
    const bin = bins.find((b) => v >= b.lo && v < b.hi) ?? bins[bins.length - 1]!;
    bin.count += 1;
  }
  return bins;
}

export function binIndexFor(bins: Bin[], value: number | null): number {
  if (value === null) return -1;
  const i = bins.findIndex((b) => value >= b.lo && value < b.hi);
  return i === -1 ? bins.length - 1 : i;
}

export function aggregate(
  regions: ChoroplethRegion[],
  metric: ChoroplethMetric,
  weightMetricId: string,
): number | null {
  const present = regions.filter((r) => r.values[metric.id] != null);
  if (present.length === 0) return null;
  if (metric.aggregate === "sum") {
    return present.reduce((sum, r) => sum + (r.values[metric.id] ?? 0), 0);
  }
  let num = 0;
  let den = 0;
  for (const r of present) {
    const w = r.values[weightMetricId];
    if (w == null) continue;
    num += (r.values[metric.id] ?? 0) * w;
    den += w;
  }
  return den === 0 ? null : num / den;
}

function trimNum(n: number): string {
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10);
}

export function formatValue(
  value: number | null,
  metric: ChoroplethMetric,
  noAccounts: string,
): string {
  if (value === null) return noAccounts;
  if (metric.format === "currency") {
    const cur = metric.currency ?? "$";
    const abs = Math.abs(value);
    const sign = value < 0 ? "−" : "";
    if (abs >= 1_000_000) return `${sign}${cur}${(abs / 1_000_000).toFixed(1)}M`;
    return `${sign}${cur}${Math.round(abs / 1000)}K`;
  }
  if (metric.format === "change") {
    if (value === 0) return "0.0%";
    return `${value > 0 ? "+" : "−"}${Math.abs(value).toFixed(1)}%`;
  }
  return `${value.toFixed(1)}%`;
}

export function formatTick(value: number, metric: ChoroplethMetric): string {
  if (metric.format === "currency") {
    const cur = metric.currency ?? "$";
    const abs = Math.abs(value);
    const sign = value < 0 ? "−" : "";
    if (abs >= 1_000_000) return `${sign}${cur}${trimNum(abs / 1_000_000)}M`;
    return `${sign}${cur}${trimNum(abs / 1000)}K`;
  }
  if (value === 0) return "0%";
  if (metric.format === "change") {
    return `${value > 0 ? "+" : "−"}${trimNum(Math.abs(value))}%`;
  }
  return `${trimNum(value)}%`;
}

export function ordinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

export function fillTemplate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? `{${key}}`));
}

export function singularNoun(noun: string): string {
  if (noun.endsWith("ies")) return `${noun.slice(0, -3)}y`;
  if (noun.endsWith("ses")) return noun.slice(0, -2);
  if (noun.endsWith("s")) return noun.slice(0, -1);
  return noun;
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
