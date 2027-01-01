import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ChevronRight, Search } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { GOALS } from "./data";
import { DEFAULT_LABELS as L } from "./labels";
import { Delta, RowIcon, Segmented } from "./parts";
import { fmtDur, fmtInt } from "./series";
import type { Dim, Row } from "./types";

export interface ScaledRow extends Row { pageviews: number }

export function BreakdownCard({ title, dim, rows, switcher, onOpenRow, onViewAll, filtered }: {
  title: string; dim: Dim; rows: ScaledRow[];
  switcher: { options: { id: string; label: string }[]; value: string; onChange: (v: string) => void };
  onOpenRow: (dim: Dim, row: ScaledRow) => void;
  onViewAll: () => void; filtered: boolean;
}) {
  const top = rows.slice(0, 5);
  const max = Math.max(1, ...top.map((r) => r.visitors));
  return (
    <section className="flex min-w-0 flex-col rounded-[16px] border border-border bg-surface px-1.5 pt-[18px] @min-[640px]:px-[7px] pb-1.5 @min-[640px]:pt-2">
      <div className="flex items-center gap-2 ps-[6px]">
        <h3 className="flex-1 truncate font-[family-name:var(--font-display)] text-[13px] leading-[14.3px] font-medium tracking-[-0.03em]">
          {title}
        </h3>
        <Segmented options={switcher.options} value={switcher.value} onChange={switcher.onChange} label={title} />
      </div>
      <div className="mt-3 flex items-center gap-3 px-2.5 text-[12px] text-muted @min-[640px]:mt-1 @min-[640px]:gap-0">
        <span className="flex-1">{dim.label}</span>
        <span className="w-14 text-end @min-[640px]:w-16">Visitors</span>
        <span className="w-[52px] text-end @min-[640px]:w-[72px]">Change</span>
      </div>
      <div className="mt-2 grid grid-cols-[minmax(min-content,1fr)] gap-0.5 @min-[640px]:mt-1">
        {top.map((r) => (
          <button key={r.name} type="button" onClick={() => onOpenRow(dim, r)}
            className="relative flex h-11 items-center gap-2.5 rounded-[14px] px-2.5 text-start text-[13px] hover:bg-surface-muted @min-[640px]:h-9 @min-[640px]:gap-0">
            <span aria-hidden className="absolute inset-y-[3px] start-[3px] rounded-[11px] bg-accent/[0.09]"
              style={{ width: `calc(${(r.visitors / max) * 100}% - 6px)` }} />
            <span className="relative flex flex-1 items-center gap-2.5 @min-[640px]:min-w-0 @min-[640px]:gap-2">
              <RowIcon icon={r.icon} flag={r.flag} />
              <span className="tracking-[0.02em] whitespace-nowrap @min-[640px]:tracking-normal @min-[640px]:truncate" dir="auto">{r.name}</span>
            </span>
            <span className="relative w-14 shrink-0 text-end tabular-nums @min-[640px]:w-16">{fmtInt(r.visitors)}</span>
            <span className="relative flex w-[52px] shrink-0 justify-start @min-[640px]:w-[72px] @min-[640px]:justify-end"><Delta value={r.change} /></span>
          </button>
        ))}
        {top.length === 0 && <div className="px-2.5 py-8 text-center text-[13px] text-muted">No data</div>}
      </div>
      <button type="button" onClick={onViewAll}
        className="mt-0.5 flex h-11 items-center gap-1 self-start rounded-[13px] px-3 text-[13px] text-secondary hover:bg-surface-muted hover:text-foreground @min-[640px]:h-7">
        {filtered ? "Open the full table" : `${L.viewAll} ${dim.rows.length} ${dim.plural}`}
        <ChevronRight size={14} strokeWidth={1.5} aria-hidden className="rtl:-scale-x-100" />
      </button>
    </section>
  );
}

type SortKey = "name" | "visitors" | "change" | "pageviews" | "bounce" | "duration" | "signups";

export function DimensionTable({ dim, rows, switcher, onOpenRow, averages, total }: {
  dim: Dim; rows: ScaledRow[]; total: number;
  switcher: { options: { id: string; label: string }[]; value: string; onChange: (v: string) => void };
  onOpenRow: (dim: Dim, row: ScaledRow) => void;
  averages: string;
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "visitors", dir: -1 });
  const shown = useMemo(() => {
    const filtered = rows.filter((r) => r.name.toLowerCase().includes(query.toLowerCase()));
    return [...filtered].sort((a, b) => {
      const av = a[sort.key], bv = b[sort.key];
      return (typeof av === "string" ? av.localeCompare(bv as string) : (av as number) - (bv as number)) * sort.dir;
    });
  }, [rows, query, sort]);
  const cols: { key: SortKey; label: string; cls: string }[] = [
    { key: "name", label: dim.label, cls: "text-start" },
    { key: "visitors", label: "Visitors", cls: "text-end" },
    { key: "change", label: "Change", cls: "text-end" },
    { key: "pageviews", label: "Page views", cls: "hidden text-end min-[900px]:table-cell" },
    { key: "bounce", label: "Bounce rate", cls: "hidden text-end min-[1080px]:table-cell" },
    { key: "duration", label: "Duration", cls: "hidden text-end min-[1080px]:table-cell" },
    { key: "signups", label: "Signups", cls: "hidden text-end min-[760px]:table-cell" },
  ];
  const toggleSort = (key: SortKey) =>
    setSort((s) => ({ key, dir: s.key === key ? (s.dir === 1 ? -1 : 1) : key === "name" ? 1 : -1 }));

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <Segmented options={switcher.options} value={switcher.value} onChange={switcher.onChange} label={dim.label} />
        <span className="text-[13px] text-muted tabular-nums">{shown.length} of {rows.length} {dim.plural}</span>
        <label className="ms-auto flex h-9 w-[240px] max-w-full items-center gap-2 rounded-[12px] border border-border bg-surface px-3">
          <Search size={15} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden />
          <input value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${dim.plural}`} aria-label={`Search ${dim.plural}`}
            className="w-full bg-transparent text-[13px] outline-none placeholder:text-muted" />
        </label>
      </div>
      <div className="mt-4 overflow-hidden rounded-[14px] border border-border bg-surface">
        <table className="w-full table-fixed border-collapse text-[13px]"><colgroup><col className="w-[34.6%]" /></colgroup>
          <thead>
            <tr className="border-b border-border-subtle">
              {cols.map((c) => (
                <th key={c.key} aria-sort={sort.key === c.key ? (sort.dir === 1 ? "ascending" : "descending") : undefined}
                  className={twMerge("px-4 py-2.5 font-normal", c.cls)}>
                  <button type="button" onClick={() => toggleSort(c.key)}
                    className={twMerge("inline-flex items-center gap-[5px] text-[12px]",
                      sort.key === c.key ? "font-medium text-foreground" : "text-muted hover:text-foreground")}>
                    {c.label}
                    {sort.key === c.key
                      ? (sort.dir === -1
                        ? <ArrowDown size={14} strokeWidth={2} aria-hidden />
                        : <ArrowUp size={14} strokeWidth={2} aria-hidden />)
                      : c.key !== "name" && <span aria-hidden className="w-[14px]" />}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.name} className="hover:bg-surface-muted">
                <td className="px-4 py-0">
                  <button type="button" onClick={() => onOpenRow(dim, r)}
                    className="relative flex h-10 w-full min-w-0 items-center gap-2 text-start">
                    <RowIcon icon={r.icon} flag={r.flag} />
                    <span className="tracking-[0.02em] whitespace-nowrap @min-[640px]:tracking-normal @min-[640px]:truncate" dir="auto">{r.name}</span>
                    <span aria-hidden className="absolute bottom-[5px] start-0 h-[2px] rounded-full bg-accent/45"
                      style={{ width: `${Math.min(102, Math.max(3, (r.visitors / Math.max(1, total)) * 283))}%` }} />
                  </button>
                </td>
                <td className="px-4 text-end font-normal tabular-nums">{fmtInt(r.visitors)}</td>
                <td className="px-4 text-end"><Delta value={r.change} /></td>
                <td className="hidden px-4 text-end font-normal tabular-nums min-[900px]:table-cell">{fmtInt(r.pageviews)}</td>
                <td className="hidden px-4 text-end font-normal tabular-nums min-[1080px]:table-cell">{r.bounce.toFixed(1)}%</td>
                <td className="hidden px-4 text-end font-normal tabular-nums min-[1080px]:table-cell">{fmtDur(r.duration)}</td>
                <td className="hidden px-4 text-end font-normal tabular-nums min-[760px]:table-cell">
                  {fmtInt(r.signups)} <span className="text-muted">{((r.signups / Math.max(1, r.visitors)) * 100).toFixed(1)}%</span>
                </td>
              </tr>
            ))}
            {shown.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-muted">No matches</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[13px] text-muted">{averages}</p>
    </div>
  );
}

export function EngagementTable({ rows, onOpenRow, dim, total }: {
  rows: ScaledRow[]; dim: Dim; total: number; onOpenRow: (dim: Dim, row: ScaledRow) => void;
}) {
  return (
    <section className="mt-8">
      <h3 className="px-0.5 font-[family-name:var(--font-display)] text-[13px] leading-[14.3px] font-medium tracking-[-0.03em]">
        Engagement by source
      </h3>
      <div className="mt-3 overflow-hidden rounded-[14px] border border-border bg-surface">
        <table className="w-full table-fixed border-collapse text-[13px]"><colgroup><col className="w-[34.6%]" /></colgroup>
          <thead>
            <tr className="border-b border-border-subtle text-[12px] text-muted">
              <th className="px-4 py-2.5 text-start font-normal">Source</th>
              <th className="px-4 py-2.5 text-end font-normal">Visitors</th>
              <th className="px-4 py-2.5 text-end font-normal">Change</th>
              <th className="hidden px-4 py-2.5 text-end font-normal min-[900px]:table-cell">Bounce rate</th>
              <th className="hidden px-4 py-2.5 text-end font-normal min-[760px]:table-cell">Duration</th>
              <th className="px-4 py-2.5 text-end font-normal">Conversion</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, 6).map((r) => (
              <tr key={r.name} className="hover:bg-surface-muted">
                <td className="px-4 py-0">
                  <button type="button" onClick={() => onOpenRow(dim, r)}
                    className="relative flex h-10 w-full min-w-0 items-center gap-2 text-start">
                    <RowIcon icon={r.icon} flag={r.flag} />
                    <span className="tracking-[0.02em] whitespace-nowrap @min-[640px]:tracking-normal @min-[640px]:truncate" dir="auto">{r.name}</span>
                    <span aria-hidden className="absolute bottom-[5px] start-0 h-[2px] rounded-full bg-accent/45"
                      style={{ width: `${Math.min(102, Math.max(3, (r.visitors / Math.max(1, total)) * 283))}%` }} />
                  </button>
                </td>
                <td className="px-4 text-end font-normal tabular-nums">{fmtInt(r.visitors)}</td>
                <td className="px-4 text-end"><Delta value={r.change} /></td>
                <td className="hidden px-4 text-end font-normal tabular-nums min-[900px]:table-cell">{r.bounce.toFixed(1)}%</td>
                <td className="hidden px-4 text-end font-normal tabular-nums min-[760px]:table-cell">{fmtDur(r.duration)}</td>
                <td className="px-4 text-end font-normal tabular-nums">{((r.signups / Math.max(1, r.visitors)) * 100).toFixed(1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function GoalsTable({ scale }: { scale: number }) {
  return (
    <div>
      <p className="text-[13px] text-secondary">{GOALS.length} goals, counted once per visitor</p>
      <div className="mt-4 overflow-hidden rounded-[14px] border border-border bg-surface">
        <table className="w-full table-fixed border-collapse text-[13px]"><colgroup><col className="w-[34.6%]" /></colgroup>
          <thead>
            <tr className="border-b border-border-subtle text-[12px] text-muted">
              <th className="px-4 py-2.5 text-start font-normal">Goal</th>
              <th className="px-4 py-2.5 text-end font-normal">Uniques</th>
              <th className="hidden px-4 py-2.5 text-end font-normal min-[760px]:table-cell">Total</th>
              <th className="hidden px-4 py-2.5 text-end font-normal min-[900px]:table-cell">Conversion</th>
              <th className="px-4 py-2.5 text-end font-normal">Change</th>
            </tr>
          </thead>
          <tbody>
            {GOALS.map((g) => (
              <tr key={g.name} className="hover:bg-surface-muted">
                <td className="px-4 py-[5px]">
                  <span className="block leading-4">{g.name}</span>
                  <span className="block text-[12px] leading-[14px] text-muted">{g.sub}</span>
                </td>
                <td className="px-4 text-end font-normal tabular-nums">{fmtInt(g.uniques * scale)}</td>
                <td className="hidden px-4 text-end font-normal tabular-nums min-[760px]:table-cell">{fmtInt(g.total * scale)}</td>
                <td className="hidden px-4 text-end font-normal tabular-nums min-[900px]:table-cell">{g.conversion.toFixed(2)}%</td>
                <td className="px-4 text-end"><Delta value={g.change} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
