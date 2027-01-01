export const DAY = 86400000;
export function startOfDay(d: Date): Date { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
export function addDays(d: Date, n: number): Date { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
export function addMinutes(d: Date, n: number): Date { return new Date(d.getTime() + n * 60000); }
export function sameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
export function startOfWeek(d: Date, weekStartsOn: number): Date {
  const x = startOfDay(d); const diff = (x.getDay() - weekStartsOn + 7) % 7; return addDays(x, -diff);
}
export function minutesOf(d: Date): number { return d.getHours() * 60 + d.getMinutes(); }
export function at(day: Date, h: number, m = 0): Date { const x = startOfDay(day); x.setHours(h, m, 0, 0); return x; }
export function isoWeek(d: Date): number {
  const x = startOfDay(d); const day = (x.getDay() + 6) % 7; x.setDate(x.getDate() - day + 3);
  const first = new Date(x.getFullYear(), 0, 4); const fday = (first.getDay() + 6) % 7;
  first.setDate(first.getDate() - fday + 3);
  return 1 + Math.round((x.getTime() - first.getTime()) / (7 * DAY));
}
export function fmtTime(d: Date, locale = "en-US"): string {
  return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: d.getMinutes() ? "2-digit" : undefined }).format(d);
}
export function fmtRange(start: Date, end: Date, locale = "en-US"): string {
  const s = fmtTime(start, locale); const e = fmtTime(end, locale);
  const sMer = s.slice(-2), eMer = e.slice(-2);
  const sShort = sMer === eMer ? s.slice(0, -3) : s;
  return `${sShort} – ${e}`;
}
export function fmtDuration(start: Date, end: Date): string {
  const mins = Math.round((end.getTime() - start.getTime()) / 60000);
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60), m = mins % 60;
  return m ? `${h} hr ${m} min` : `${h} hr`;
}
export function monthGrid(year: number, month: number, weekStartsOn: number): Date[] {
  const first = new Date(year, month, 1);
  const start = startOfWeek(first, weekStartsOn);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}
