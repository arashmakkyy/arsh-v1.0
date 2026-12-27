import type { BeeswarmDatum, BeeswarmMetric } from "./types";

export interface Scale {
  domain: [number, number];
  ticks: number[];
  x: (value: number) => number;
  invert: (px: number) => number;
}

export interface Placed {
  datum: BeeswarmDatum;
  x: number;
  y: number;
  row: string | null;
}

export interface Layout {
  placed: Map<string, Placed>;
  rows: Array<{ key: string; label: string; count: number; top: number; center: number }>;
  radius: number;
  scale: Scale;
}

const PAD = 8;
const GAP = 1.4;

function niceLogBounds(min: number, max: number): [number, number] {
  const lo = Math.max(min, 1e-9);
  const pLo = 10 ** Math.floor(Math.log10(lo));
  const pHi = 10 ** Math.floor(Math.log10(Math.max(max, lo)));
  const loBound = [5, 2, 1].map((m) => m * pLo).find((v) => v <= lo) ?? pLo;
  const hiBound = [1, 2, 5, 10].map((m) => m * pHi).find((v) => v >= max) ?? 10 * pHi;
  return [loBound, hiBound === loBound ? hiBound * 10 : hiBound];
}

function linearTicks(min: number, max: number): { domain: [number, number]; ticks: number[] } {
  const span = Math.max(max - min, 1e-9);
  const raw = span / 4;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * pow).find((s) => span / s <= 4.5) ?? 10 * pow;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Math.round(v * 1e9) / 1e9);
  return { domain: [lo, hi === lo ? lo + step : hi], ticks };
}

export function makeScale(metric: BeeswarmMetric, values: number[], width: number): Scale {
  const inner = Math.max(width - PAD * 2, 1);
  const finite = values.filter((v) => Number.isFinite(v));
  const min = finite.length ? Math.min(...finite) : 0;
  const max = finite.length ? Math.max(...finite) : 1;
  if (metric.scale === "log") {
    const domain = niceLogBounds(Math.max(min, 1e-9), Math.max(max, min * 1.01, 1e-9));
    const [lo, hi] = [Math.log10(domain[0]), Math.log10(domain[1])];
    const ticks: number[] = [];
    for (let p = Math.ceil(lo); p <= Math.floor(hi); p += 1) ticks.push(10 ** p);
    return {
      domain,
      ticks,
      x: (v) => PAD + ((Math.log10(Math.max(v, domain[0])) - lo) / (hi - lo)) * inner,
      invert: (px) => 10 ** (lo + ((px - PAD) / inner) * (hi - lo)),
    };
  }
  const { domain, ticks } = linearTicks(min, max);
  const [lo, hi] = domain;
  return {
    domain,
    ticks,
    x: (v) => PAD + ((v - lo) / (hi - lo)) * inner,
    invert: (px) => lo + ((px - PAD) / inner) * (hi - lo),
  };
}

/** Greedy beeswarm pack: each dot takes the y closest to the centre line that clears its neighbours. */
function packRow(items: Array<{ datum: BeeswarmDatum; x: number }>, radius: number) {
  const dMin = radius * 2 + GAP;
  const sorted = [...items].sort((a, b) => a.x - b.x);
  const placed: Array<{ x: number; y: number }> = [];
  const out = new Map<string, number>();
  let half = radius;
  for (const item of sorted) {
    const near = placed.filter((p) => Math.abs(p.x - item.x) < dMin);
    const candidates = [0];
    for (const p of near) {
      const dy = Math.sqrt(Math.max(0, dMin * dMin - (item.x - p.x) ** 2));
      candidates.push(p.y + dy, p.y - dy);
    }
    candidates.sort((a, b) => Math.abs(a) - Math.abs(b));
    const y =
      candidates.find((c) =>
        near.every((p) => (item.x - p.x) ** 2 + (c - p.y) ** 2 >= dMin * dMin - 1e-6),
      ) ?? 0;
    placed.push({ x: item.x, y });
    out.set(item.datum.id, y);
    half = Math.max(half, Math.abs(y) + radius);
  }
  return { offsets: out, half };
}

export function layoutBeeswarm(args: {
  data: BeeswarmDatum[];
  metric: BeeswarmMetric;
  groupBy: string | null;
  groupOrder?: Record<string, string[]>;
  hidden: Set<string>;
  width: number;
  height: number;
  rtl: boolean;
}): Layout {
  const { data, metric, groupBy, groupOrder, hidden, width, height, rtl } = args;
  const scale = makeScale(metric, data.map((d) => d.values[metric.key] ?? 0), width);
  const shown = data.filter((d) => !hidden.has(d.category));
  const rowKeys: string[] = [];
  if (groupBy) {
    const seen = [...new Set(shown.map((d) => d.groups?.[groupBy] ?? ""))];
    const order = groupOrder?.[groupBy] ?? [];
    rowKeys.push(...order.filter((k) => seen.includes(k)), ...seen.filter((k) => !order.includes(k)));
  }
  const rowCount = Math.max(rowKeys.length, 1);
  const band = height / rowCount;
  const labelSpace = groupBy ? 18 : 0;
  const rows = (groupBy ? rowKeys : [null]).map((key, i) => ({
    key: key ?? "",
    label: key ?? "",
    count: key === null ? shown.length : shown.filter((d) => (d.groups?.[groupBy ?? ""] ?? "") === key).length,
    top: i * band,
    center: i * band + labelSpace + (band - labelSpace) / 2,
  }));
  const byRow = rows.map((row) =>
    shown
      .filter((d) => !groupBy || (d.groups?.[groupBy] ?? "") === row.key)
      .map((datum) => {
        const px = scale.x(datum.values[metric.key] ?? 0);
        return { datum, x: rtl ? width - px : px };
      }),
  );
  let radius = Math.min(4.6, Math.max(width / 128, 1.4));
  const usable = (band - labelSpace) / 2;
  while (radius > 1.4 && byRow.some((items) => packRow(items, radius).half > usable)) {
    radius = Math.max(1.4, radius * 0.94);
  }
  const placed = new Map<string, Placed>();
  byRow.forEach((items, i) => {
    const { offsets } = packRow(items, radius);
    for (const item of items) {
      placed.set(item.datum.id, {
        datum: item.datum,
        x: item.x,
        y: rows[i]!.center + (offsets.get(item.datum.id) ?? 0),
        row: groupBy ? rows[i]!.key : null,
      });
    }
  });
  return { placed, rows: groupBy ? rows : [], radius, scale };
}

export function categoryColor(index: number, explicit?: string): string {
  if (explicit) return explicit;
  const derived = [
    "var(--accent)",
    "oklch(from var(--accent) calc(l * 0.82) c calc(h + 61))",
    "oklch(from var(--accent) calc(l * 1.24) c calc(h - 172))",
  ];
  return derived[index] ?? `var(--series-${(index % 4) + 1})`;
}
