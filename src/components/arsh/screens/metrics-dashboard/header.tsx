import { useEffect, useMemo, useState } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import * as Popover from "@radix-ui/react-popover";
import { CalendarDays, Check, ChevronDown, Download, Menu, Search, X } from "lucide-react";
import { DIMS } from "./data";
import { DEFAULT_LABELS as L } from "./labels";
import { FilterIcon, RowIcon } from "./parts";
import type { DimId, Filter, RangeId } from "./types";

export const RANGES: { id: RangeId; label: string }[] = [
  { id: "7d", label: "Last 7 days" },
  { id: "30d", label: "Last 30 days" },
  { id: "90d", label: "Last 90 days" },
  { id: "mtd", label: "Month to date" },
  { id: "lastMonth", label: "Last month" },
];

const FILTER_DIMS: { dim: DimId; title: string; take: number }[] = [
  { dim: "pages", title: "Page", take: 4 },
  { dim: "referrers", title: "Source", take: 4 },
  { dim: "campaigns", title: "Campaign", take: 4 },
  { dim: "countries", title: "Country", take: 4 },
  { dim: "devices", title: "Device", take: 3 },
  { dim: "browsers", title: "Browser", take: 4 },
  { dim: "systems", title: "OS", take: 4 },
];

const btn =
  "flex h-8 shrink-0 items-center gap-1.5 rounded-[14px] border border-border bg-surface px-3 text-[13px] hover:bg-surface-muted";

function FilterPopover({ filters, onToggle }: {
  filters: Filter[]; onToggle: (f: Filter) => void;
}) {
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const groups = useMemo(() => FILTER_DIMS.map((g) => ({
    ...g,
    rows: DIMS[g.dim].rows
      .filter((r) => !query || r.name.toLowerCase().includes(query.toLowerCase()))
      .slice(0, query ? 6 : g.take),
  })).filter((g) => g.rows.length > 0), [query]);
  const flat = groups.flatMap((g) => g.rows.map((r) => ({ dim: g.dim, value: r.name })));

  return (
    <Popover.Root open={open} onOpenChange={(o) => { setOpen(o); if (o) { setQuery(""); setHighlight(0); } }}>
      <Popover.Trigger asChild>
        <button type="button" className={btn}>
          <FilterIcon className="shrink-0" />
          {L.filter}
          {filters.length > 0 && (
            <span className="grid size-[18px] place-items-center rounded-full bg-accent text-[11px] font-medium text-accent-foreground">
              {filters.length}
            </span>
          )}
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content sideOffset={8} align="start" alignOffset={5}
          className="z-50 w-[302px] max-w-[calc(100vw-24px)] overflow-hidden rounded-[16px] border border-border bg-surface shadow-[var(--shadow-floating)]">
          <div className="flex items-center gap-2 border-b border-border-subtle px-3.5">
            <Search size={15} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden />
            <input
              autoFocus value={query} role="combobox" aria-expanded aria-controls="md-filter-list"
              aria-activedescendant={flat[highlight] ? `md-filter-${highlight}` : undefined}
              onChange={(e) => { setQuery(e.target.value); setHighlight(0); }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") { e.preventDefault(); setHighlight((h) => Math.min(flat.length - 1, h + 1)); }
                if (e.key === "ArrowUp") { e.preventDefault(); setHighlight((h) => Math.max(0, h - 1)); }
                if (e.key === "Enter" && flat[highlight]) { e.preventDefault(); onToggle(flat[highlight]); }
              }}
              placeholder="Filter by page, source, country…"
              className="h-[38px] w-full bg-transparent text-[13px] outline-none placeholder:text-muted"
            />
          </div>
          <div id="md-filter-list" role="listbox" className="max-h-[305px] overflow-y-auto p-1.5">
            {groups.map((g) => (
              <div key={g.dim}>
                <div className="px-2.5 pt-[9px] pb-0 text-[12px] text-muted">{g.title}</div>
                {g.rows.map((r) => {
                  const idx = flat.findIndex((f) => f.dim === g.dim && f.value === r.name);
                  const active = filters.some((f) => f.dim === g.dim && f.value === r.name);
                  return (
                    <button key={r.name} id={`md-filter-${idx}`} role="option" aria-selected={active}
                      type="button" onClick={() => onToggle({ dim: g.dim, value: r.name })}
                      onMouseEnter={() => setHighlight(idx)}
                      className={`flex h-[34px] w-full items-center gap-2.5 rounded-[10px] px-2.5 text-start text-[13px] ${idx === highlight ? "bg-surface-muted" : ""}`}>
                      <RowIcon icon={r.icon} flag={r.flag} />
                      <span className="flex-1 truncate" dir="auto">{r.name}</span>
                      {active && <Check size={15} strokeWidth={2} className="text-accent" aria-hidden />}
                    </button>
                  );
                })}
              </div>
            ))}
            {flat.length === 0 && <div className="px-2.5 py-6 text-center text-[13px] text-muted">No matches</div>}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function Header({ range, rangeLabel, shortLabel, onRange, filters, onToggleFilter, onClearFilters, dateLabel, onExport, exported, onOpenNav }: {
  range: RangeId; rangeLabel: string; shortLabel: string; onRange: (r: RangeId) => void;
  filters: Filter[]; onToggleFilter: (f: Filter) => void; onClearFilters: () => void;
  dateLabel: string; onExport: () => void; exported: boolean; onOpenNav: () => void;
}) {
  return (
    <header className="flex items-center gap-2 px-3 pt-4 sm:px-8 sm:pt-6">
      <button type="button" onClick={onOpenNav} aria-label={L.openNavigation}
        className="grid size-8 shrink-0 place-items-center rounded-[10px] text-secondary hover:bg-surface-muted min-[900px]:hidden">
        <Menu size={17} strokeWidth={1.5} aria-hidden />
      </button>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button type="button" className={btn}>
            <CalendarDays size={15} strokeWidth={1.5} className="text-secondary" aria-hidden />
            <span className="hidden min-[761px]:inline">{rangeLabel}</span>
            <span className="min-[761px]:hidden">{shortLabel}</span>
            <ChevronDown size={14} strokeWidth={1.5} className="text-muted" aria-hidden />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content sideOffset={8} align="start"
            className="z-50 w-[200px] rounded-[14px] border border-border bg-surface p-1.5 shadow-[var(--shadow-floating)]">
            {RANGES.map((r) => (
              <DropdownMenu.Item key={r.id} onSelect={() => onRange(r.id)}
                className="flex h-9 cursor-pointer items-center gap-2 rounded-[10px] px-2.5 text-[13px] outline-none data-[highlighted]:bg-surface-muted">
                <span className="flex-1">{r.label}</span>
                {range === r.id && <Check size={15} strokeWidth={2} className="text-accent" aria-hidden />}
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>

      <FilterPopover filters={filters} onToggle={onToggleFilter} />

      {filters.length > 0 && (
        <>
          <button type="button" onClick={onClearFilters}
            className="h-8 shrink-0 rounded-[10px] px-2 text-[13px] text-secondary hover:text-foreground">
            {L.clearAll}
          </button>
          <div className="flex min-w-0 items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {filters.map((f) => (
              <span key={`${f.dim}-${f.value}`}
                className="flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-accent/40 bg-accent/[0.07] ps-3 pe-1.5 text-[13px]">
                <span className="text-secondary">{DIMS[f.dim].label} is</span>
                <span className="font-medium" dir="auto">{f.value}</span>
                <button type="button" onClick={() => onToggleFilter(f)}
                  aria-label={`Remove filter: ${DIMS[f.dim].label} is ${f.value}`}
                  className="grid size-5 place-items-center rounded-full text-secondary hover:bg-accent/15 hover:text-foreground">
                  <X size={13} strokeWidth={1.5} aria-hidden />
                </button>
              </span>
            ))}
          </div>
        </>
      )}

      <div className="ms-auto flex shrink-0 items-center gap-3">
        <span className="hidden text-[13px] text-muted min-[761px]:inline" dir="ltr">{dateLabel}</span>
        <button type="button" onClick={onExport} className={`${btn} min-[761px]:min-w-[106px] justify-center`} aria-live="polite">
          {exported
            ? <Check size={15} strokeWidth={2} className="text-tone-green" aria-hidden />
            : <Download size={15} strokeWidth={1.5} aria-hidden />}
          <span className="hidden min-[761px]:inline">{exported ? L.exported : L.export}</span>
        </button>
      </div>
    </header>
  );
}
