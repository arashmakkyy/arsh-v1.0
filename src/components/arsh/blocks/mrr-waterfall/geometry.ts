import type { MrrMovement, MrrPeriod } from "./data";

export type MrrUnit = "usd" | "percent";

const MINUS = "−";

export function fmtUsd(value: number, signed = false): string {
  const abs = Math.abs(value).toLocaleString("en-US");
  if (value < 0) return `${MINUS}$${abs}`;
  return signed ? `+$${abs}` : `$${abs}`;
}

export function fmtPercentOfStart(value: number, start: number, signed = false, decimals = 2): string {
  const pct = (value / start) * 100;
  const body = `${Math.abs(pct).toFixed(decimals)}%`;
  if (pct < 0) return `${MINUS}${body}`;
  return signed ? `+${body}` : body;
}

export function fmtAmount(value: number, unit: MrrUnit, start: number, signed: boolean): string {
  return unit === "usd" ? fmtUsd(value, signed) : fmtPercentOfStart(value, start, signed);
}

export function barLabel(m: MrrMovement, unit: MrrUnit, start: number): string {
  const signed = m.kind === "gain" || m.kind === "loss";
  if (unit === "percent") return fmtPercentOfStart(m.amount, start, signed, 1);
  const k = (Math.abs(m.amount) / 1000).toFixed(1);
  if (m.amount < 0) return `${MINUS}$${k}k`;
  return signed ? `+$${k}k` : `$${k}k`;
}

/** Cumulative MRR level after each movement (index 0 = starting level). */
export function levels(period: MrrPeriod): number[] {
  const out: number[] = [];
  let level = 0;
  period.movements.forEach((m, i) => {
    level = i === 0 || m.kind === "end" ? m.amount : level + m.amount;
    out.push(level);
  });
  return out;
}

export interface Domain {
  min: number;
  max: number;
  step: number;
  ticks: number[];
}

function niceStep(raw: number): number {
  const pow = 10 ** Math.floor(Math.log10(raw));
  const n = raw / pow;
  const nice = n < 1.5 ? 1 : n < 2.25 ? 2 : n < 3.75 ? 2.5 : n < 7.5 ? 5 : 10;
  return nice * pow;
}

/** Truncated-axis domain: headroom above the peak, room below the start so
 *  the start/end bars read as broken-axis columns. */
export function domainFor(values: number[]): Domain {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = Math.max(hi - lo, 1);
  const step = niceStep(span / 3.5);
  const min = Math.floor((lo - span * 0.55) / step) * step;
  const max = Math.ceil((hi + span * 0.1) / step) * step;
  const ticks: number[] = [];
  for (let t = min; t <= max + step / 2; t += step) ticks.push(Math.round(t * 1000) / 1000);
  return { min, max, step, ticks };
}

export function tickLabel(tick: number, unit: MrrUnit): string {
  if (unit === "percent") return `${Math.round(tick)}%`;
  return `$${Math.round(tick / 1000)}k`;
}

export function movementAria(m: MrrMovement, unit: MrrUnit, start: number): string {
  const signed = m.kind === "gain" || m.kind === "loss";
  return `${m.title}, ${fmtAmount(m.amount, unit, start, signed)}, ${m.accounts.toLocaleString("en-US")} ${m.meta}`;
}
