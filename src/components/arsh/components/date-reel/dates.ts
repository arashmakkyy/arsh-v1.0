import type { DateReelLabels, DateReelMode } from "./types";

export const DAY_MS = 86_400_000;

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function addDays(d: Date, n: number): Date {
  const next = new Date(d);
  next.setDate(next.getDate() + n);
  return next;
}

export function daysBetween(a: Date, b: Date): number {
  return Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / DAY_MS);
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function clampDay(d: Date): Date {
  const max = daysInMonth(d.getFullYear(), d.getMonth());
  if (d.getDate() > max) d.setDate(max);
  return d;
}

export interface ReelDef {
  id: string;
  label: string;
  count: number;
  wrap: boolean;
  align: "start" | "end" | "center";
  pageStep: number;
  sizers: string[];
  format: (index: number) => string;
  invalid?: (index: number, base: Date) => boolean;
  indexOf: (value: Date) => number;
  apply: (base: Date, index: number) => Date;
}

export interface ReelConfig {
  mode: DateReelMode;
  locale: string;
  labels: DateReelLabels;
  today: Date;
  minDate: Date;
  maxDate: Date;
  minuteStep: number;
  hourCycle: 12 | 24;
}

const pad2 = (n: number) => String(n).padStart(2, "0");

export function buildReels(cfg: ReelConfig): ReelDef[] {
  const { locale, labels, today, minDate, maxDate, minuteStep, hourCycle } = cfg;
  const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, opts);
  const weekdayShort = fmt({ weekday: "short" });
  const monthShort = fmt({ month: "short" });
  const monthLong = fmt({ month: "long" });
  const periodFmt = fmt({ hour: "numeric", hourCycle: "h12" });
  const periodOf = (h: number) =>
    periodFmt.formatToParts(new Date(2026, 0, 1, h)).find((p) => p.type === "dayPeriod")?.value ??
    (h < 12 ? "AM" : "PM");

  const dayReel: ReelDef = {
    id: "day",
    label: labels.day,
    count: daysBetween(minDate, maxDate) + 1,
    wrap: false,
    align: "end",
    pageStep: 7,
    sizers: [labels.today, ...[0, 1, 2, 3, 4, 5, 6].flatMap((wd) =>
      Array.from({ length: 12 }, (_, m) =>
        `${weekdayShort.format(new Date(2026, m, 1 + wd))}, ${monthShort.format(new Date(2026, m, 1))} 00`,
      ),
    )],
    format: (i) => {
      const d = addDays(minDate, i);
      if (daysBetween(today, d) === 0) return labels.today;
      return `${weekdayShort.format(d)}, ${monthShort.format(d)} ${d.getDate()}`;
    },
    indexOf: (v) => daysBetween(minDate, v),
    apply: (base, i) => {
      const d = addDays(minDate, i);
      const next = new Date(base);
      next.setFullYear(d.getFullYear(), d.getMonth(), d.getDate());
      return next;
    },
  };

  const monthReel: ReelDef = {
    id: "month",
    label: labels.month,
    count: 12,
    wrap: true,
    align: "end",
    pageStep: 3,
    sizers: Array.from({ length: 12 }, (_, m) => monthLong.format(new Date(2026, m, 1))),
    format: (i) => monthLong.format(new Date(2026, i, 1)),
    indexOf: (v) => v.getMonth(),
    apply: (base, i) => {
      const next = new Date(base);
      next.setDate(1);
      next.setMonth(i);
      next.setDate(Math.min(base.getDate(), daysInMonth(next.getFullYear(), i)));
      return next;
    },
  };

  const dateReel: ReelDef = {
    id: "date",
    label: labels.date,
    count: 31,
    wrap: false,
    align: "center",
    pageStep: 7,
    sizers: ["00"],
    format: (i) => String(i + 1),
    invalid: (i, base) => i >= daysInMonth(base.getFullYear(), base.getMonth()),
    indexOf: (v) => v.getDate() - 1,
    apply: (base, i) => {
      const next = new Date(base);
      next.setDate(Math.min(i + 1, daysInMonth(base.getFullYear(), base.getMonth())));
      return next;
    },
  };

  const minYear = minDate.getFullYear();
  const yearReel: ReelDef = {
    id: "year",
    label: labels.year,
    count: maxDate.getFullYear() - minYear + 1,
    wrap: false,
    align: "start",
    pageStep: 10,
    sizers: ["0000"],
    format: (i) => String(minYear + i),
    indexOf: (v) => v.getFullYear() - minYear,
    apply: (base, i) => {
      const next = new Date(base);
      next.setFullYear(minYear + i);
      return clampDay(next);
    },
  };

  const hourReel: ReelDef = {
    id: "hour",
    label: labels.hour,
    count: hourCycle,
    wrap: true,
    align: "end",
    pageStep: hourCycle === 12 ? 3 : 6,
    sizers: [hourCycle === 12 ? "12" : "00"],
    format: (i) => (hourCycle === 12 ? String(i === 0 ? 12 : i) : pad2(i)),
    indexOf: (v) => (hourCycle === 12 ? v.getHours() % 12 : v.getHours()),
    apply: (base, i) => {
      const next = new Date(base);
      if (hourCycle === 12) next.setHours((base.getHours() >= 12 ? 12 : 0) + i);
      else next.setHours(i);
      return next;
    },
  };

  const minuteReel: ReelDef = {
    id: "minute",
    label: labels.minute,
    count: 60 / minuteStep,
    wrap: true,
    align: "start",
    pageStep: Math.max(1, Math.round(15 / minuteStep)),
    sizers: ["00"],
    format: (i) => pad2(i * minuteStep),
    indexOf: (v) => Math.round(v.getMinutes() / minuteStep) % (60 / minuteStep),
    apply: (base, i) => {
      const next = new Date(base);
      next.setMinutes(i * minuteStep, 0, 0);
      return next;
    },
  };

  const periodReel: ReelDef = {
    id: "period",
    label: labels.period,
    count: 2,
    wrap: false,
    align: "start",
    pageStep: 1,
    sizers: [periodOf(9), periodOf(21)],
    format: (i) => periodOf(i === 0 ? 9 : 21),
    indexOf: (v) => (v.getHours() >= 12 ? 1 : 0),
    apply: (base, i) => {
      const next = new Date(base);
      next.setHours((base.getHours() % 12) + i * 12);
      return next;
    },
  };

  const time = hourCycle === 12 ? [hourReel, minuteReel, periodReel] : [hourReel, minuteReel];
  if (cfg.mode === "date") return [monthReel, dateReel, yearReel];
  if (cfg.mode === "time") return time;
  return [dayReel, ...time];
}

const APPLY_ORDER = ["year", "month", "day", "date", "hour", "minute", "period"];

export function applyIndices(base: Date, defs: ReelDef[], indices: Record<string, number>): Date {
  let value = new Date(base);
  for (const id of APPLY_ORDER) {
    const def = defs.find((d) => d.id === id);
    const index = indices[id];
    if (def && index !== undefined) value = def.apply(value, index);
  }
  return value;
}

export function relativeDay(value: Date, today: Date, locale: string): string {
  const diff = daysBetween(today, value);
  if (diff >= 2 && diff <= 6)
    return new Intl.DateTimeFormat(locale, { weekday: "long" }).format(value);
  const text = new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(diff, "day");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function summarize(
  value: Date,
  cfg: ReelConfig,
): { main: string; sub: string; sentence: string } {
  const { locale, labels, today, hourCycle, mode } = cfg;
  const longDate = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(value);
  const time = new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
    hourCycle: hourCycle === 12 ? "h12" : "h23",
  }).format(value);
  const rel = relativeDay(value, today, locale);
  if (mode === "date") return { main: longDate, sub: rel, sentence: longDate };
  if (mode === "time") return { main: time, sub: rel, sentence: `${rel} ${labels.at} ${time}` };
  const main = `${rel} ${labels.at} ${time}`;
  return { main, sub: longDate, sentence: `${main}. ${longDate}` };
}
