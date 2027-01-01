/** Builds an ISO day string from parts, e.g. iso(2026, 11, 12). */
export function iso(year: number, month: number, day: number): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${year}-${pad(month)}-${pad(day)}`;
}

/** The sample clock: Thursday 12 November 2026. */
export const TODAY = iso(2026, 11, 12);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function parseDay(day: string): Date {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1, d ?? 1));
}

export function addDays(day: string, days: number): string {
  const date = parseDay(day);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function formatDay(day: string): string {
  const date = parseDay(day);
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

export function money(value: number): string {
  return value.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export function moneyShort(value: number): string {
  if (value >= 1000) {
    const k = value / 1000;
    return `$${k.toFixed(1).replace(/\.0$/, "")}k`;
  }
  return money(value);
}

export function roundCents(value: number): number {
  return Math.round((value + 1e-9) * 100) / 100;
}
