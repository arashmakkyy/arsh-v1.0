/** Charge-curve math, formatting and the cable path table. */

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * Taper shape measured from the reference curve, keyed by normalized
 * progress from `taperAt` to full. Values are the fraction of peak power.
 */
const TAPER = [1, 0.888, 0.732, 0.58, 0.447, 0.34, 0.257, 0.195, 0.15, 0.119, 0.098];
/** Monotone (Fritsch–Carlson) slopes so the taper never wiggles. */
const SLOPES = TAPER.map((_, i) => {
  const d = (j: number) => (TAPER[j + 1] ?? 0) - (TAPER[j] ?? 0);
  if (i === 0) return d(0);
  if (i === TAPER.length - 1) return d(i - 1);
  const a = d(i - 1);
  const b = d(i);
  return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
});

/** Fraction of peak power the curve allows at a state of charge. */
export function curveFactor(soc: number, taperAt: number): number {
  const ramp = 0.62 + 0.38 * smooth(clamp(soc / 10, 0, 1));
  if (soc <= taperAt) return ramp;
  const t = clamp((soc - taperAt) / Math.max(1, 100 - taperAt), 0, 1) * (TAPER.length - 1);
  const i = Math.min(TAPER.length - 2, Math.floor(t));
  const a = TAPER[i] ?? 1;
  const b = TAPER[i + 1] ?? a;
  const u = t - i;
  const u2 = u * u;
  const u3 = u2 * u;
  return (
    (2 * u3 - 3 * u2 + 1) * a +
    (u3 - 2 * u2 + u) * (SLOPES[i] ?? 0) +
    (-2 * u3 + 3 * u2) * b +
    (u3 - u2) * (SLOPES[i + 1] ?? 0)
  );
}

export function powerAt(soc: number, maxPower: number, taperAt: number): number {
  return maxPower * curveFactor(soc, taperAt);
}

/** Minutes to charge from `soc` to `limit`, integrating the curve in 48 steps. */
export function minutesToLimit(
  soc: number,
  limit: number,
  capacity: number,
  maxPower: number,
  taperAt: number,
): number {
  if (limit <= soc) return 0;
  const steps = 48;
  const stepPct = (limit - soc) / steps;
  let minutes = 0;
  for (let i = 0; i < steps; i++) {
    const mid = soc + stepPct * (i + 0.5);
    const kw = Math.max(1, powerAt(mid, maxPower, taperAt));
    minutes += ((stepPct / 100) * capacity) / kw * 60;
  }
  return minutes;
}

export const fmtKw = (kw: number) => `${Math.round(kw)} kW`;
export const fmtKwh = (kwh: number) => `${kwh.toFixed(1)} kWh`;

export function fmtMinutes(minutes: number): string {
  const total = Math.max(0, Math.round(minutes));
  if (total < 60) return `${total} min`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export function fmtCost(cost: number, currency: string, locale: string): string {
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency }).format(cost);
  } catch {
    return `${currency} ${cost.toFixed(2)}`;
  }
}

/** Cable cubic from the charger holster to the pack nub, in scene units. */
const CABLE = [
  [84, 176],
  [140, 238],
  [168, 120],
  [212, 120],
] as const;

function cablePoint(t: number): [number, number] {
  const p0 = CABLE[0], p1 = CABLE[1], p2 = CABLE[2], p3 = CABLE[3];
  const u = 1 - t;
  const x = u ** 3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t ** 3 * p3[0];
  const y = u ** 3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t ** 3 * p3[1];
  return [x, y];
}

/** Arc-length table so packets travel the cable at an even pace. */
const TABLE: Array<{ x: number; y: number; len: number }> = [];
{
  let prev = cablePoint(0);
  let len = 0;
  TABLE.push({ x: prev[0], y: prev[1], len: 0 });
  for (let i = 1; i <= 96; i++) {
    const p = cablePoint(i / 96);
    len += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    TABLE.push({ x: p[0], y: p[1], len });
    prev = p;
  }
}

export const CABLE_LENGTH = TABLE[TABLE.length - 1]?.len ?? 0;

/** Point at an arc-length distance along the cable. */
export function cableAt(distance: number): [number, number] {
  const d = clamp(distance, 0, CABLE_LENGTH);
  let lo = 0;
  let hi = TABLE.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if ((TABLE[mid]?.len ?? 0) < d) lo = mid + 1;
    else hi = mid;
  }
  const b = TABLE[lo] ?? TABLE[TABLE.length - 1];
  const a = TABLE[Math.max(0, lo - 1)] ?? b;
  if (!a || !b) return [84, 176];
  const span = Math.max(0.0001, b.len - a.len);
  const t = clamp((d - a.len) / span, 0, 1);
  return [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t];
}

/** Scene geometry shared by the scene, the pill and drag math. */
export const PACK = { x: 244, width: 728, shellX: 232, shellWidth: 752 } as const;
export const packX = (pct: number) => PACK.x + (PACK.width * clamp(pct, 0, 100)) / 100;
