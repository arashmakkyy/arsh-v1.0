export const DAY = 1440;
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const mod = (n: number, m: number) => ((n % m) + m) % m;
export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Angle in degrees clockwise from top for a local minute-of-day (noon at top). */
export const angleOf = (localMinutes: number) => ((localMinutes - 720) / DAY) * 360;

export function polar(cx: number, cy: number, r: number, localMinutes: number) {
  const a = (angleOf(localMinutes) * Math.PI) / 180;
  return { x: cx + r * Math.sin(a), y: cy - r * Math.cos(a) };
}

/** Annulus sector path between two local times (minutes), going clockwise. */
export function sectorPath(cx: number, cy: number, rOuter: number, rInner: number, start: number, end: number) {
  let sweep = mod(end - start, DAY);
  if (sweep === 0) sweep = DAY;
  const large = sweep > DAY / 2 ? 1 : 0;
  const o1 = polar(cx, cy, rOuter, start);
  const o2 = polar(cx, cy, rOuter, start + sweep);
  const i2 = polar(cx, cy, rInner, start + sweep);
  const i1 = polar(cx, cy, rInner, start);
  const f = (n: number) => n.toFixed(2);
  return [
    `M ${f(o1.x)} ${f(o1.y)}`,
    `A ${rOuter} ${rOuter} 0 ${large} 1 ${f(o2.x)} ${f(o2.y)}`,
    `L ${f(i2.x)} ${f(i2.y)}`,
    `A ${rInner} ${rInner} 0 ${large} 0 ${f(i1.x)} ${f(i1.y)}`,
    "Z",
  ].join(" ");
}

export interface ClockParts { hour: string; minute: string; meridiem: string | null }

export function clockParts(localMinutes: number, hourCycle: 12 | 24): ClockParts {
  const m = mod(Math.round(localMinutes), DAY);
  const h24 = Math.floor(m / 60);
  const minute = String(m % 60).padStart(2, "0");
  if (hourCycle === 24) return { hour: String(h24).padStart(2, "0"), minute, meridiem: null };
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return { hour: String(h12), minute, meridiem: h24 < 12 ? "AM" : "PM" };
}

export function formatClock(localMinutes: number, hourCycle: 12 | 24) {
  const p = clockParts(localMinutes, hourCycle);
  return p.meridiem ? `${p.hour}:${p.minute} ${p.meridiem}` : `${p.hour}:${p.minute}`;
}

export function utcLabel(offset: number) {
  const sign = offset < 0 ? "−" : "+";
  const abs = Math.abs(offset);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${sign}${h}${m ? `:${String(m).padStart(2, "0")}` : ""}`;
}

export function diffLabel(diffMinutes: number) {
  const abs = Math.abs(diffMinutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  const amount = m ? `${h}:${String(m).padStart(2, "0")}` : `${h}`;
  return `${amount} h ${diffMinutes > 0 ? "ahead" : "behind"}`;
}

export const isDaytime = (localMinutes: number) => {
  const m = mod(localMinutes, DAY);
  return m >= 360 && m < 1080;
};

export const isAtWork = (localMinutes: number, working: [number, number]) => {
  const m = mod(localMinutes, DAY);
  const [start, end] = working;
  return start <= end ? m >= start && m < end : m >= start || m < end;
};
