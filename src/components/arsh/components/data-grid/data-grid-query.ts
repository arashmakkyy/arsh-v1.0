import { format, isIsoDay, isNumeric, isoDay as iso, parseDay } from "./data-grid-model";
import type {
  DataGridAggregate,
  DataGridColumn,
  DataGridColumnType,
  DataGridFilters,
  DataGridRow,
  DataGridSort,
  DataGridValue,
} from "./types";

type Cmp = (a: number) => boolean;
function comparison(expr: string): { op: string; rest: string } {
  const m = /^(>=|<=|!=|=|>|<)\s*(.*)$/.exec(expr.trim());
  return m ? { op: m[1]!, rest: m[2]! } : { op: "=", rest: expr.trim() };
}
const applyOp = (op: string, a: number, b: number) =>
  op === ">" ? a > b : op === ">=" ? a >= b : op === "<" ? a < b : op === "<=" ? a <= b : op === "!=" ? a !== b : a === b;

export function numberFilter(expression: string): Cmp | null | "invalid" {
  const t = expression.trim();
  if (!t) return null;
  const range = /^(.+?)\.\.(.+)$/.exec(t);
  const read = (s: string) => {
    const n = Number(s.replace(/[$%\s,]/g, ""));
    return Number.isFinite(n) && s.trim() !== "" ? n : null;
  };
  if (range) {
    const lo = read(range[1]!);
    const hi = read(range[2]!);
    if (lo === null || hi === null) return "invalid";
    return (v) => v >= lo && v <= hi;
  }
  const { op, rest } = comparison(t);
  const n = read(rest);
  if (n === null) return "invalid";
  return (v) => applyOp(op, v, n);
}

export function dateFilter(expression: string): ((isoDay: string) => boolean) | null | "invalid" {
  const t = expression.trim();
  if (!t) return null;
  const bound = (s: string, end: boolean): string | null => {
    if (/^\d{4}$/.test(s)) return end ? `${s}-12-31` : `${s}-01-01`;
    if (/^\d{4}-\d{2}$/.test(s)) {
      if (!end) return `${s}-01`;
      const [y, m] = s.split("-").map(Number) as [number, number];
      return iso(y, m, new Date(Date.UTC(y, m, 0)).getUTCDate());
    }
    return parseDay(s);
  };
  const range = /^(.+?)\.\.(.+)$/.exec(t);
  if (range) {
    const lo = bound(range[1]!.trim(), false);
    const hi = bound(range[2]!.trim(), true);
    if (!lo || !hi) return "invalid";
    return (v) => v >= lo && v <= hi;
  }
  const { op, rest } = comparison(t);
  const lo = bound(rest, false);
  const hi = bound(rest, true);
  if (!lo || !hi) return "invalid";
  if (op === "=") return (v) => v >= lo && v <= hi;
  if (op === "!=") return (v) => v < lo || v > hi;
  if (op === ">") return (v) => v > hi;
  if (op === ">=") return (v) => v >= lo;
  if (op === "<") return (v) => v < lo;
  return (v) => v <= hi;
}

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function rowMatcher(
  columns: DataGridColumn[],
  filters: DataGridFilters,
  search: string,
  searchColumns?: DataGridColumn[],
): ((row: DataGridRow) => boolean) | null {
  const tests: ((row: DataGridRow) => boolean)[] = [];
  for (const col of columns) {
    const f = filters[col.key];
    if (f === undefined || f === "" || (Array.isArray(f) && f.length === 0)) continue;
    if (Array.isArray(f)) {
      const set = new Set(f);
      tests.push((row) => set.has(String(row[col.key] ?? "")));
    } else if (isNumeric(col)) {
      const fn = numberFilter(f);
      if (fn && fn !== "invalid") tests.push((row) => typeof row[col.key] === "number" && fn(row[col.key] as number));
    } else if (col.type === "date") {
      const fn = dateFilter(f);
      if (fn && fn !== "invalid") tests.push((row) => typeof row[col.key] === "string" && fn(row[col.key] as string));
    } else if (f.startsWith("=")) {
      const q = fold(f.slice(1));
      tests.push((row) => fold(format(row[col.key], col)) === q);
    } else if (f.startsWith("!")) {
      const q = fold(f.slice(1));
      tests.push((row) => !fold(format(row[col.key], col)).includes(q));
    } else {
      const q = fold(f);
      tests.push((row) => fold(format(row[col.key], col)).includes(q));
    }
  }
  const words = fold(search).split(/\s+/).filter(Boolean);
  if (words.length) {
    const cols = searchColumns ?? columns;
    tests.push((row) => {
      const hay = fold(cols.map((c) => format(row[c.key], c)).join(" "));
      return words.every((w) => hay.includes(w));
    });
  }
  return tests.length ? (row) => tests.every((t) => t(row)) : null;
}

export function sortRows(rows: DataGridRow[], sort: DataGridSort[], columns: DataGridColumn[]): DataGridRow[] {
  if (!sort.length) return rows;
  const byKey = new Map(columns.map((c) => [c.key, c]));
  return rows
    .map((row, i) => ({ row, i }))
    .sort((a, b) => {
      for (const { key, dir } of sort) {
        const col = byKey.get(key);
        const va = a.row[key];
        const vb = b.row[key];
        const emptyA = va === null || va === undefined || va === "";
        const emptyB = vb === null || vb === undefined || vb === "";
        if (emptyA || emptyB) {
          if (emptyA && emptyB) continue;
          return emptyA ? 1 : -1;
        }
        let cmp: number;
        if (typeof va === "number" && typeof vb === "number") cmp = va - vb;
        else if (col?.type === "select" && col.options) cmp = col.options.indexOf(String(va)) - col.options.indexOf(String(vb));
        else cmp = String(va).localeCompare(String(vb), "en-US", { numeric: true });
        if (cmp !== 0) return dir === "asc" ? cmp : -cmp;
      }
      return a.i - b.i;
    })
    .map(({ row }) => row);
}

export function defaultAggregate(column: DataGridColumn): DataGridAggregate {
  if (column.aggregate) return column.aggregate;
  if (column.type === "number" || column.type === "currency") return "sum";
  if (column.type === "percent") return "average";
  return "none";
}

export function aggregate(rows: DataGridRow[], column: DataGridColumn, kind: DataGridAggregate): number | null {
  if (kind === "none") return null;
  if (kind === "count") return rows.filter((r) => r[column.key] !== null && r[column.key] !== undefined && r[column.key] !== "").length;
  const nums = rows.map((r) => r[column.key]).filter((v): v is number => typeof v === "number");
  if (!nums.length) return null;
  if (kind === "sum") return nums.reduce((a, b) => a + b, 0);
  if (kind === "average") return nums.reduce((a, b) => a + b, 0) / nums.length;
  if (kind === "min") return Math.min(...nums);
  return Math.max(...nums);
}

const DAY = 86400000;
export function extend(
  source: DataGridValue[],
  count: number,
  forward: boolean,
  type?: DataGridColumnType,
): DataGridValue[] {
  if (!source.length || count <= 0) return [];
  const out: DataGridValue[] = [];
  const nums = source.every((v) => typeof v === "number") ? (source as number[]) : null;
  if (nums && nums.length > 1) {
    const step = nums[1]! - nums[0]!;
    if (nums.every((v, i) => i === 0 || Math.abs(v - nums[i - 1]! - step) < 1e-9)) {
      const base = forward ? nums[nums.length - 1]! : nums[0]!;
      for (let i = 1; i <= count; i++) out.push(base + (forward ? step * i : -step * i));
      return forward ? out : out.reverse();
    }
  }
  if (type === "date" && source.every((v) => isIsoDay(v))) {
    const days = (source as string[]).map((v) => Date.parse(v) / DAY);
    const parts = (source as string[]).map((v) => v.split("-").map(Number) as [number, number, number]);
    const sameDom = parts.every((p) => p[2] === parts[0]![2]);
    const monthEnds = parts.every((p) => p[2] === new Date(Date.UTC(p[0], p[1], 0)).getUTCDate());
    if (days.length > 1 && (sameDom || monthEnds)) {
      const monthStep = (parts[1]![0] - parts[0]![0]) * 12 + (parts[1]![1] - parts[0]![1]);
      if (monthStep !== 0) {
        const base = forward ? parts[parts.length - 1]! : parts[0]!;
        for (let i = 1; i <= count; i++) {
          const total = base[0] * 12 + (base[1] - 1) + (forward ? monthStep * i : -monthStep * i);
          const y = Math.floor(total / 12);
          const m = (total % 12) + 1;
          const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
          out.push(iso(y, m, monthEnds ? last : Math.min(base[2], last)));
        }
        return forward ? out : out.reverse();
      }
    }
    if (days.length > 1) {
      const step = days[1]! - days[0]!;
      if (days.every((v, i) => i === 0 || v - days[i - 1]! === step)) {
        const base = forward ? days[days.length - 1]! : days[0]!;
        for (let i = 1; i <= count; i++)
          out.push(new Date((base + (forward ? step * i : -step * i)) * DAY).toISOString().slice(0, 10));
        return forward ? out : out.reverse();
      }
    }
  }
  for (let i = 0; i < count; i++) out.push(source[i % source.length]!);
  return forward ? out : out.reverse();
}
