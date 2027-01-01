import {
  ChevronDown, ChevronLeft, ChevronRight, Package, Pipette, Ruler, Search, Tag,
} from "lucide-react";
import { useState, type ReactNode, type RefObject } from "react";
import { cn } from "./cn";
import type { ListingLabels } from "./labels";
import { filterCount, MenuRow, pill, Popover, type FilterState } from "./menus";
import type { ListingColor, SortId, StatusFilter, ViewId } from "./types";

interface Props {
  L: ListingLabels;
  query: string;
  onQuery: (q: string) => void;
  searchRef: RefObject<HTMLInputElement | null>;
  status: StatusFilter;
  onStatus: (s: StatusFilter) => void;
  filters: FilterState;
  onFilters: (f: FilterState) => void;
  collections: Array<{ name: string; count: number }>;
  colors: Array<ListingColor & { count: number }>;
  sizes: Array<{ name: string; count: number }>;
  priceBounds: [number, number];
  money: (n: number) => string;
  sort: SortId;
  onSort: (s: SortId) => void;
  view: ViewId;
  onView: (v: ViewId) => void;
  page: number;
  pageCount: number;
  rangeLabel: string | null;
  onPage: (p: number) => void;
  onClearAll: () => void;
  showClear: boolean;
  compact: boolean;
  panelOpen?: boolean;
}

export function Toolbar(p: Props) {
  const { L } = p;
  const [open, setOpen] = useState<"status" | "filters" | "sort" | null>(null);
  const [section, setSection] = useState<string | null>(null);
  const toggle = (k: typeof open) => setOpen((v) => (v === k ? null : k));
  const statusOptions: Array<[StatusFilter, string]> = [
    ["all", L.status], ["active", L.active], ["draft", L.drafts], ["low", L.lowStock], ["archived", L.archived],
  ];
  const sortOptions: Array<[SortId, string]> = [
    ["featured", L.featured], ["best-selling", L.bestSelling], ["newest", L.newest],
    ["stock-asc", L.lowestStock], ["price-asc", L.lowestPrice], ["price-desc", L.highestPrice],
  ];
  const sortLabel = sortOptions.find(([id]) => id === p.sort)?.[1] ?? L.featured;
  const statusLabel = statusOptions.find(([id]) => id === p.status)?.[1] ?? L.status;
  const fc = filterCount(p.filters);
  const wrap = p.compact || !!p.panelOpen;
  const deskWrap = !!p.panelOpen && !p.compact;
  const [lo, hi] = p.filters.price ?? p.priceBounds;
  const priceSpan = Math.max(1, p.priceBounds[1] - p.priceBounds[0]);
  const loPct = ((lo - p.priceBounds[0]) / priceSpan) * 100;
  const hiPct = ((hi - p.priceBounds[0]) / priceSpan) * 100;

  const toggleIn = (key: "collections" | "colors" | "sizes", value: string) => {
    const list = p.filters[key];
    p.onFilters({ ...p.filters, [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value] });
  };

  const sectionHead = (id: string, label: string, icon: ReactNode) => (
    <button
      type="button"
      aria-expanded={section === id}
      onClick={() => setSection((v) => (v === id ? null : id))}
      className={cn(
        "flex h-9 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-start text-[13px] outline-none transition hover:bg-foreground/[0.04] focus-visible:ring-2 focus-visible:ring-accent",
        section === id ? "bg-foreground/[0.04] text-accent" : "text-foreground",
      )}
    >
      <span className="text-secondary">{icon}</span>
      <span className="flex-1"><bdi>{label}</bdi></span>
      <ChevronDown size={14} strokeWidth={1.5} aria-hidden="true" className={cn("text-muted transition-transform", section === id && "rotate-180")} />
    </button>
  );

  return (
    <div className={cn("flex flex-wrap items-center gap-2 max-[899px]:gap-y-[13px]", deskWrap && "gap-y-0")}>
      <label
        className={cn(
          "order-1 flex h-8 w-[206px] shrink-0 items-center gap-2 rounded-[14px] border border-border-subtle bg-surface px-3 transition focus-within:ring-2 focus-within:ring-accent max-[899px]:order-first max-[899px]:h-11 max-[899px]:w-full",
        )}
      >
        <Search size={15} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
        <input
          ref={p.searchRef}
          value={p.query}
          onChange={(e) => p.onQuery(e.target.value)}
          placeholder={L.searchPlaceholder}
          aria-label={L.searchPlaceholder}
          className="min-w-0 flex-1 bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted"
        />
        {!p.compact && (
          <kbd className="flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border border-border text-[11px] font-medium text-secondary">/</kbd>
        )}
      </label>

      <div className={cn("relative order-2", wrap && "order-4", deskWrap && "mt-2", p.compact && "-mt-[5px]")}>
        <button type="button" aria-haspopup="menu" aria-expanded={open === "status"} onClick={() => toggle("status")} className={cn(pill, "w-[124px]")}>
          <span className="flex-1 truncate text-start"><bdi>{statusLabel}</bdi></span>
          <ChevronDown size={14} strokeWidth={1.5} aria-hidden="true" className={cn("text-muted transition-transform", open === "status" && "rotate-180")} />
        </button>
        <Popover open={open === "status"} onClose={() => setOpen(null)} label={L.status}>
          <div className="w-[112px]" role="menu">
            {statusOptions.map(([id, label]) => (
              <MenuRow key={id} label={label} checked={p.status === id}
                onClick={() => { p.onStatus(id); setOpen(null); }} />
            ))}
          </div>
        </Popover>
      </div>

      <div className={cn("relative order-3", wrap && "order-5", deskWrap && "mt-2", p.compact && "-mt-[5px]")}>
        <button
          type="button" aria-haspopup="dialog" aria-expanded={open === "filters"}
          onClick={() => toggle("filters")}
          className={cn(pill, "min-w-[86px] justify-between", fc > 0 && "border-accent/40 bg-accent/10")}
        >
          <bdi>{fc > 0 ? `${L.filters}: ${fc}` : L.filters}</bdi>
          <ChevronDown size={14} strokeWidth={1.5} aria-hidden="true" className={cn("text-muted transition-transform", open === "filters" && "rotate-180")} />
        </button>
        <Popover open={open === "filters"} onClose={() => setOpen(null)} label={L.filters}>
          <div className="w-[276px]">
            {sectionHead("collection", L.collection, <Package size={15} strokeWidth={1.5} aria-hidden="true" />)}
            {section === "collection" && p.collections.map((c) => (
              <MenuRow key={c.name} label={c.name} count={c.count} checked={p.filters.collections.includes(c.name)}
                onClick={() => toggleIn("collections", c.name)} />
            ))}
            {sectionHead("price", L.price, <Tag size={15} strokeWidth={1.5} aria-hidden="true" />)}
            {section === "price" && (
              <div className="px-2.5 pb-2 pt-1">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="font-medium text-foreground"><bdi>{L.price}</bdi></span>
                  <span className="text-secondary tabular-nums" dir="ltr">{p.money(lo)} – {p.money(hi)}</span>
                </div>
                <div className="relative mt-2 h-6" dir="ltr">
                  <span aria-hidden="true" className="absolute inset-x-3 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-border" />
                  <span aria-hidden="true" className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-accent"
                    style={{ left: `calc(12px + (100% - 24px) * ${loPct / 100})`, right: `calc(12px + (100% - 24px) * ${(100 - hiPct) / 100})` }} />
                  {([
                    [L.minPrice, lo, (v: number) => p.onFilters({ ...p.filters, price: [Math.min(v, hi), hi] })],
                    [L.maxPrice, hi, (v: number) => p.onFilters({ ...p.filters, price: [lo, Math.max(v, lo)] })],
                  ] as const).map(([label, value, set]) => (
                    <input key={label} type="range" aria-label={label} min={p.priceBounds[0]} max={p.priceBounds[1]} step={1} value={value}
                      onChange={(e) => set(Number(e.target.value))}
                      className="pointer-events-none absolute inset-0 h-6 w-full appearance-none bg-transparent outline-none [&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-border [&::-moz-range-thumb]:bg-surface [&::-moz-range-thumb]:shadow-md [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-border [&::-webkit-slider-thumb]:bg-surface [&::-webkit-slider-thumb]:shadow-md" />
                  ))}
                </div>
                <button type="button" onClick={() => p.onFilters({ ...p.filters, price: null })}
                  className="mt-[18px] text-[13px] font-medium text-muted outline-none transition hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent">
                  <bdi>{L.anyPrice}</bdi>
                </button>
              </div>
            )}
            {sectionHead("color", L.color, <Pipette size={15} strokeWidth={1.5} aria-hidden="true" />)}
            {section === "color" && p.colors.map((c) => (
              <MenuRow key={c.id} label={c.name} count={c.count} checked={p.filters.colors.includes(c.id)}
                icon={<span className="size-3.5 shrink-0 rounded-full ring-1 ring-border" style={{ background: c.swatch }} aria-hidden="true" />}
                onClick={() => toggleIn("colors", c.id)} />
            ))}
            {sectionHead("size", L.size, <Ruler size={15} strokeWidth={1.5} aria-hidden="true" />)}
            {section === "size" && p.sizes.map((s) => (
              <MenuRow key={s.name} label={`${L.sizePrefix} ${s.name}`} count={s.count} checked={p.filters.sizes.includes(s.name)}
                icon={<Ruler size={14} strokeWidth={1.5} className="text-secondary" aria-hidden="true" />}
                onClick={() => toggleIn("sizes", s.name)} />
            ))}
          </div>
        </Popover>
      </div>

      {p.showClear && (
        <button type="button" onClick={p.onClearAll} className={cn("order-4 h-8 shrink-0 rounded-[14px] px-2 text-[13px] text-secondary outline-none transition hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent max-[899px]:h-11", wrap && "order-6")}>
          <bdi>{L.clear}</bdi>
        </button>
      )}

      {deskWrap && <div aria-hidden="true" className="order-3 basis-full" />}
      <div className={cn("order-5 ms-auto flex items-center gap-2 max-[899px]:ms-0", wrap && "order-2")}>
        <div className="relative">
          <button type="button" aria-haspopup="menu" aria-expanded={open === "sort"} onClick={() => toggle("sort")} className={cn(pill, "w-[144px] max-[899px]:w-[140px] max-[380px]:w-[112px]")}>
            <span className="flex-1 truncate text-start"><bdi>{sortLabel}</bdi></span>
            <ChevronDown size={14} strokeWidth={1.5} aria-hidden="true" className={cn("text-muted transition-transform", open === "sort" && "rotate-180")} />
          </button>
          <Popover open={open === "sort"} onClose={() => setOpen(null)} label={sortLabel}>
            <div className="w-[132px]" role="menu">
              {sortOptions.map(([id, label]) => (
                <MenuRow key={id} label={label} checked={p.sort === id}
                  onClick={() => { p.onSort(id); setOpen(null); }} />
              ))}
            </div>
          </Popover>
        </div>

        <div role="group" aria-label={`${L.grid} / ${L.list}`} className="flex shrink-0 items-center rounded-[14px] bg-surface-muted p-[3px] max-[899px]:h-[50px]">
          {(["grid", "list"] as ViewId[]).map((v) => (
            <button
              key={v} type="button" aria-pressed={p.view === v} onClick={() => p.onView(v)}
              className={cn(
                "h-[26px] rounded-xl px-2.5 text-[13px] outline-none transition focus-visible:ring-2 focus-visible:ring-accent max-[899px]:h-full",
                p.view === v ? "bg-surface text-accent shadow-sm" : "text-muted hover:text-secondary",
                v === "list" && "max-[380px]:w-[30px] max-[380px]:overflow-hidden max-[380px]:[mask-image:linear-gradient(to_right,black_14px,transparent_14px)] rtl:max-[380px]:[mask-image:linear-gradient(to_left,black_14px,transparent_14px)]",
              )}
            >
              <bdi>{v === "grid" ? L.grid : L.list}</bdi>
            </button>
          ))}
        </div>

        {p.rangeLabel && (
          <span className="w-[60px] shrink-0 whitespace-nowrap text-center text-xs text-muted tabular-nums max-[899px]:hidden" dir="ltr">{p.rangeLabel}</span>
        )}
        {p.view === "grid" && (
          <span className="relative z-10 flex shrink-0 items-center gap-1 max-[380px]:-ms-[21px] max-[380px]:gap-0">
            <button type="button" aria-label={L.previousProducts} disabled={p.page <= 0} onClick={() => p.onPage(p.page - 1)}
              className="flex size-8 items-center justify-center rounded-[14px] text-secondary outline-none transition enabled:hover:bg-foreground/[0.04] focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-35 max-[899px]:size-11 max-[380px]:bg-surface max-[380px]:disabled:opacity-100">
              <ChevronLeft size={16} strokeWidth={1.5} aria-hidden="true" className={cn("rtl:-scale-x-100", p.page <= 0 && "opacity-40")} />
            </button>
            <button type="button" aria-label={L.nextProducts} disabled={p.page >= p.pageCount - 1} onClick={() => p.onPage(p.page + 1)}
              className="flex size-8 items-center justify-center rounded-[14px] text-secondary outline-none transition enabled:hover:bg-foreground/[0.04] focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-35 max-[899px]:size-11 max-[380px]:bg-surface max-[380px]:disabled:opacity-100">
              <ChevronRight size={16} strokeWidth={1.5} aria-hidden="true" className={cn("rtl:-scale-x-100", p.page >= p.pageCount - 1 && "opacity-40")} />
            </button>
          </span>
        )}
      </div>
    </div>
  );
}
