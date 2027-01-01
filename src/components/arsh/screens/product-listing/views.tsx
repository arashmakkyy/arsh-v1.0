import { GripVertical, ImageOff, Package } from "lucide-react";
import { cn } from "./cn";
import type { ListingLabels } from "./labels";
import { ChannelMark } from "./marks";
import type { ListingProduct, SortId } from "./types";
import { CheckBox, Meter, StatusPill, stockState, totalStock } from "./ui";

export interface ViewProps {
  L: ListingLabels;
  items: ListingProduct[];
  money: (n: number) => string;
  selected: Set<string>;
  activeId: string | null;
  onOpen: (p: ListingProduct, e: React.MouseEvent) => void;
  onToggleSelect: (p: ListingProduct, shift: boolean) => void;
  onToggleAll: () => void;
  sort: SortId;
  onSortColumn: (s: SortId) => void;
  onReorder: (id: string, dir: -1 | 1) => void;
  onDragReorder: (fromId: string, toId: string) => void;
  compact: boolean;
}

function stockLabel(L: ListingLabels, p: ListingProduct): string {
  const t = totalStock(p);
  if (t === 0) return L.outOfStock;
  return t <= 10 ? `${t} ${L.leftSuffix}` : `${t} ${L.inStockSuffix}`;
}

function badgeLabel(L: ListingLabels, p: ListingProduct): string | null {
  if (p.status === "draft") return L.draft;
  if (p.status === "archived") return L.archived;
  return p.badge ?? null;
}

export function GridView(p: ViewProps) {
  const { L } = p;
  if (p.items.length === 0)
    return <p className="py-16 text-center text-[13px] text-muted"><bdi>{L.noResults}</bdi></p>;
  return (
    <div className="grid grid-cols-3 gap-2 max-[899px]:grid-cols-1" role="list">
      {p.items.map((item) => {
        const badge = badgeLabel(L, item);
        const sel = p.selected.has(item.id);
        const active = p.activeId === item.id;
        return (
          <div key={item.id} role="listitem" className="group relative">
            <button
              type="button"
              data-product-id={item.id}
              aria-label={`${item.name}, ${p.money(item.price)}, ${item.status ?? "active"}, ${totalStock(item)} ${L.inStockSuffix}`}
              onClick={(e) => p.onOpen(item, e)}
              className={cn(
                "block w-full rounded-[20px] p-2 text-start outline-none transition focus-visible:ring-2 focus-visible:ring-accent",
                (sel || active) && "bg-accent/[0.06]",
              )}
            >
              <span className="relative block aspect-square overflow-hidden rounded-xl bg-surface-muted">
                {item.image ? (
                  <img src={item.image} alt={item.alt} className="size-full object-cover" draggable={false} />
                ) : (
                  <span className="flex size-full items-center justify-center text-muted">
                    <ImageOff size={28} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                )}
                {badge && (
                  <span className={cn(
                    "absolute end-2.5 top-2.5 rounded-full bg-surface px-2 py-[3px] text-xs font-medium shadow-sm",
                    item.badge && item.status === "active" ? "text-accent" : "text-foreground",
                  )}>
                    <bdi>{badge}</bdi>
                  </span>
                )}
              </span>
              <span className="mt-2.5 block truncate px-1 text-[13px] font-[450] text-foreground">
                <bdi>{item.name}</bdi>
              </span>
              <span className="mt-[3px] flex items-baseline justify-between gap-2 px-1">
                <span className={cn("text-[13px] tabular-nums", item.compareAt ? "text-accent" : "text-foreground")} dir="ltr">
                  {p.money(item.price)}
                </span>
                <span className={cn("text-xs tabular-nums", stockState(item) === "out" ? "text-danger" : "text-muted")}>
                  <bdi>{stockLabel(L, item)}</bdi>
                </span>
              </span>
            </button>
            <span className={cn(
              "absolute start-3 top-3 transition-opacity",
              sel ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100",
            )}>
              <CheckBox checked={sel} label={`${L.selectPrefix} ${item.name}`}
                onToggle={(shift) => p.onToggleSelect(item, shift)} />
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function ListView(p: ViewProps) {
  const { L } = p;
  const allSelected = p.items.length > 0 && p.items.every((i) => p.selected.has(i.id));
  const someSelected = p.items.some((i) => p.selected.has(i.id));
  const headBtn = "flex h-8 items-center gap-1 rounded-[14px] px-1.5 text-xs text-muted outline-none transition hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent";
  const arrow = (id: SortId) => (p.sort === id ? <span aria-hidden="true">↑</span> : null);

  return (
    <div role="table" aria-label={L.products} className="max-h-[417px] min-w-0 overflow-y-auto">
      <div role="row" className="sticky top-0 z-10 flex items-center gap-2 bg-surface px-2 pb-[14px]">
        <span className="w-6 shrink-0 max-[899px]:hidden" />
        <CheckBox checked={allSelected} indeterminate={someSelected && !allSelected} label={L.selectAll} onToggle={p.onToggleAll} />
        <span role="columnheader" className="-ms-1 min-w-0 flex-1 ps-0 text-xs text-muted max-[899px]:ps-1">
          <bdi>{p.sort === "featured" ? L.productDrag : L.productColumn}</bdi>
        </span>
        <span role="columnheader" className="w-[88px] shrink-0 text-xs text-muted max-[760px]:hidden"><bdi>{L.status}</bdi></span>
        <span role="columnheader" aria-sort={p.sort === "stock-asc" ? "ascending" : undefined} className="w-[168px] shrink-0">
          <button type="button" className={headBtn} onClick={() => p.onSortColumn("stock-asc")}><bdi>{L.inventoryColumn}</bdi>{arrow("stock-asc")}</button>
        </span>
        <span role="columnheader" aria-sort={p.sort === "price-asc" ? "ascending" : p.sort === "price-desc" ? "descending" : undefined} className="w-[52px] shrink-0 text-end max-[640px]:hidden">
          <button type="button" className={cn(headBtn, "ms-auto")} onClick={() => p.onSortColumn(p.sort === "price-asc" ? "price-desc" : "price-asc")}><bdi>{L.priceColumn}</bdi>{arrow("price-asc") ?? arrow("price-desc")}</button>
        </span>
        <span role="columnheader" aria-sort={p.sort === "best-selling" ? "descending" : undefined} className="w-[52px] shrink-0 text-end max-[760px]:hidden">
          <button type="button" className={cn(headBtn, "ms-auto")} onClick={() => p.onSortColumn("best-selling")}><bdi>{L.soldColumn}</bdi>{arrow("best-selling")}</button>
        </span>
        <span role="columnheader" className="w-[84px] shrink-0 text-xs text-muted max-[760px]:hidden"><bdi>{L.channelsColumn}</bdi></span>
      </div>

      {p.items.length === 0 && (
        <p className="py-16 text-center text-[13px] text-muted"><bdi>{L.noResults}</bdi></p>
      )}
      {p.items.map((item, i) => {
        const sel = p.selected.has(item.id);
        const active = p.activeId === item.id;
        const state = stockState(item);
        return (
          <div
            key={item.id}
            role="row"
            draggable={p.sort === "featured"}
            onDragStart={(e) => e.dataTransfer.setData("text/plain", item.id)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); p.onDragReorder(e.dataTransfer.getData("text/plain"), item.id); }}
            className={cn(
              "group relative flex h-[52px] items-center gap-2 rounded-[10px] px-2 transition",
              i > 0 && "mt-px",
              sel || active ? "bg-accent/[0.06]" : "hover:bg-foreground/[0.03]",
            )}
          >
            <button
              type="button"
              aria-label={`${L.reorderPrefix} ${item.name}, ${L.positionOf} ${i + 1} ${L.of} ${p.items.length}. ${L.arrowKeysHint}`}
              onKeyDown={(e) => {
                if (e.key === "ArrowUp") { e.preventDefault(); p.onReorder(item.id, -1); }
                if (e.key === "ArrowDown") { e.preventDefault(); p.onReorder(item.id, 1); }
              }}
              className="flex h-7 w-6 shrink-0 items-center justify-center rounded-lg text-muted opacity-50 outline-none transition group-hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-accent max-[899px]:hidden"
            >
              {p.sort === "featured" && <GripVertical size={15} strokeWidth={1.5} aria-hidden="true" />}
            </button>
            <CheckBox checked={sel} label={`${L.selectPrefix} ${item.name}`}
              onToggle={(shift) => p.onToggleSelect(item, shift)} />
            <button
              type="button"
              data-product-id={item.id}
              aria-label={`${L.openPrefix} ${item.name}`}
              onClick={(e) => p.onOpen(item, e)}
              className="flex min-w-0 flex-1 items-center gap-3 rounded-[10px] text-start outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span className="size-9 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                {item.image
                  ? <img src={item.image} alt="" className="size-full object-cover" draggable={false} />
                  : <span className="flex size-full items-center justify-center text-muted"><ImageOff size={15} strokeWidth={1.5} aria-hidden="true" /></span>}
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-[13px] font-[450] text-foreground"><bdi>{item.name}</bdi></span>
                <span className="block truncate text-xs text-muted" dir="ltr">
                  {item.sku}
                </span>
              </span>
            </button>
            <span className="w-[88px] shrink-0 max-[760px]:hidden">
              <StatusPill status={item.status ?? "active"} label={item.status === "draft" ? L.draft : item.status === "archived" ? L.archived : L.active} />
            </span>
            <span className="flex w-[168px] shrink-0 items-center gap-2">
              <Meter value={totalStock(item)} tone={state} />
              <span className={cn("flex items-center gap-1 text-[13px] tabular-nums", state === "out" ? "text-danger" : state === "low" ? "text-warning" : "text-secondary")}>
                <Package size={14} strokeWidth={1.5} aria-hidden="true" className={state === "in" ? "text-muted" : ""} />
                <bdi>{stockLabel(L, item)}</bdi>
              </span>
            </span>
            <span className={cn("w-[52px] shrink-0 text-end text-[13px] tabular-nums max-[640px]:hidden", item.compareAt ? "text-accent" : "text-foreground")} dir="ltr">
              {p.money(item.price)}
            </span>
            <span className="w-[52px] shrink-0 text-end text-[13px] text-secondary tabular-nums max-[760px]:hidden" dir="ltr">
              {item.sold30 ?? 0}
            </span>
            <span className="flex w-[84px] shrink-0 items-center gap-1.5 max-[760px]:hidden">
              {(item.channels ?? []).length === 0
                ? <span className="text-xs text-muted"><bdi>{L.notListed}</bdi></span>
                : (item.channels ?? []).map((c) => <ChannelMark key={c} channel={c} size={14} />)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
