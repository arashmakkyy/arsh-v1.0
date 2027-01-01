/** ISO date helpers. All arithmetic is UTC so DST never shifts a day. */

export function iso(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function parse(isoDate: string): { y: number; m: number; d: number } {
  const [y = 1970, m = 1, d = 1] = isoDate.split("-").map(Number);
  return { y, m, d };
}

export function toDate(isoDate: string): Date {
  const { y, m, d } = parse(isoDate);
  return new Date(Date.UTC(y, m - 1, d));
}

export function fromDate(date: Date): string {
  return iso(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

export function addDays(isoDate: string, days: number): string {
  const date = toDate(isoDate);
  date.setUTCDate(date.getUTCDate() + days);
  return fromDate(date);
}

export function diffDays(a: string, b: string): number {
  return Math.round((toDate(b).getTime() - toDate(a).getTime()) / 86400000);
}

/** 0 = Sunday … 6 = Saturday. */
export function weekday(isoDate: string): number {
  return toDate(isoDate).getUTCDay();
}

export function monthOf(isoDate: string): string {
  return isoDate.slice(0, 7);
}

export function addMonths(month: string, delta: number): string {
  const [y = 1970, m = 1] = month.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** The 42 grid days (6 weeks) covering a YYYY-MM month. */
export function gridDays(month: string, weekStartsOn: 0 | 1): string[] {
  const first = `${month}-01`;
  const lead = (weekday(first) - weekStartsOn + 7) % 7;
  const start = addDays(first, -lead);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

export function fmt(isoDate: string, locale: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...options }).format(toDate(isoDate));
}

export function monthTitle(month: string, locale: string): string {
  return fmt(`${month}-01`, locale, { month: "long", year: "numeric" });
}

export function monthTitleShort(month: string, locale: string): string {
  return fmt(`${month}-01`, locale, { month: "short", year: "numeric" });
}

/** "9:30a" chip time. */
export function chipTime(time: string): string {
  const [h = 0, m = 0] = time.split(":").map(Number);
  const suffix = h < 12 ? "a" : "p";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return m ? `${hour}:${String(m).padStart(2, "0")}${suffix}` : `${hour}${suffix}`;
}

/** "10:00 AM" panel time. */
export function panelTime(time: string, locale: string): string {
  const [h = 0, m = 0] = time.split(":").map(Number);
  return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" })
    .format(new Date(Date.UTC(2000, 0, 1, h, m)));
}

export function minutes(time: string): number {
  const [h = 0, m = 0] = time.split(":").map(Number);
  return h * 60 + m;
}

export function durationLabel(start: string, end: string): string {
  const total = Math.max(0, minutes(end) - minutes(start));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (!h) return `${m}m`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function rangeLabel(start: string, end: string | undefined, locale: string): string {
  const from = fmt(start, locale, { month: "short", day: "numeric" });
  if (!end || end === start) return from;
  return `${from} to ${fmt(end, locale, { month: "short", day: "numeric" })}`;
}
