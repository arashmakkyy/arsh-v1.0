import type { DataGridAggregate, DataGridColumn, DataGridValue } from "./types";

export const isNumeric = (col: DataGridColumn) =>
  col.type === "number" || col.type === "currency" || col.type === "percent";

const numFmt = (decimals: number) =>
  new Intl.NumberFormat("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

export function formatDay(iso: string, options?: Intl.DateTimeFormatOptions): string {
  const [y = 1970, m = 1, d = 1] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    ...(options ?? { month: "short", day: "numeric", year: "numeric" }),
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function format(value: DataGridValue | undefined, column: DataGridColumn): string {
  if (value === null || value === undefined || value === "") return "";
  if (column.type === "date") return typeof value === "string" && isIsoDay(value) ? formatDay(value, column.dateFormat) : String(value);
  if (isNumeric(column) && typeof value === "number") {
    const body = numFmt(column.decimals ?? 0).format(Math.abs(value));
    const sign = value < 0 ? "−" : "";
    if (column.type === "currency") return `${sign}$${body}`;
    if (column.type === "percent") return `${sign}${body}%`;
    return `${sign}${body}`;
  }
  return String(value);
}

/** Compact aggregate text for the totals row, e.g. 2.4M, $783.1M, 67.3%. */
export function formatAggregate(value: number, column: DataGridColumn, kind: DataGridAggregate): string {
  const decimals = (column.decimals ?? 0) + (kind === "average" ? 1 : 0);
  const abs = Math.abs(value);
  const body =
    abs >= 10000
      ? new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(abs)
      : numFmt(Math.min(decimals, 2)).format(abs);
  const sign = value < 0 ? "−" : "";
  if (column.type === "currency") return `${sign}$${body}`;
  if (column.type === "percent") return `${sign}${body}%`;
  return `${sign}${body}`;
}

export function isIsoDay(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return false;
  const [, y, mo, d] = m.map(Number) as unknown as [string, number, number, number];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
  january: 1, february: 2, march: 3, april: 4, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
};
export const isoDay = (y: number, m: number, d: number) =>
  `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

export function parseDay(text: string): string | null {
  const t = text.trim();
  let m = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(t);
  if (m) {
    const v = isoDay(Number(m[1]), Number(m[2]), Number(m[3]));
    return isIsoDay(v) ? v : null;
  }
  m = /^([A-Za-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/.exec(t);
  if (m && MONTHS[m[1]!.toLowerCase()]) {
    const v = isoDay(Number(m[3]), MONTHS[m[1]!.toLowerCase()]!, Number(m[2]));
    return isIsoDay(v) ? v : null;
  }
  m = /^(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+)\s+(\d{4})$/.exec(t);
  if (m && MONTHS[m[2]!.toLowerCase()]) {
    const v = isoDay(Number(m[3]), MONTHS[m[2]!.toLowerCase()]!, Number(m[1]));
    return isIsoDay(v) ? v : null;
  }
  return null;
}

export function parse(
  text: string,
  column: DataGridColumn,
  options?: string[],
): { ok: true; value: DataGridValue } | { ok: false } {
  const t = text.trim();
  if (t === "") return { ok: true, value: isNumeric(column) ? null : "" };
  if (column.type === "date") {
    const day = parseDay(t);
    return day ? { ok: true, value: day } : { ok: false };
  }
  if (column.type === "select") {
    const opts = options ?? column.options ?? [];
    const hit = opts.find((o) => o.toLowerCase() === t.toLowerCase());
    if (hit !== undefined) return { ok: true, value: hit };
    return opts.length ? { ok: false } : { ok: true, value: t };
  }
  if (isNumeric(column)) {
    let s = t.replace(/[$%\s,]/g, "").replace(/−/g, "-");
    let neg = false;
    if (/^\(.*\)$/.test(s)) {
      neg = true;
      s = s.slice(1, -1);
    }
    if (!/^-?\d*\.?\d+$/.test(s)) return { ok: false };
    const n = Number(s);
    return Number.isFinite(n) ? { ok: true, value: neg ? -n : n } : { ok: false };
  }
  return { ok: true, value: text };
}

export * from "./data-grid-query";
