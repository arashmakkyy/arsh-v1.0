import { ArrowLeft, Check, ChevronRight, Download, FilePen, Menu, PanelRight, Plus, X } from "lucide-react";
import { cn } from "./cn";
import { DetailsPanel } from "./details";
import { ArchiveBox } from "./marks";
import { EMPTY_FILTERS } from "./menus";
import { Sidebar, channelName } from "./sidebar";
import { Toolbar } from "./toolbar";
import type { ProductListingProps, SortId } from "./types";
import { PAGE_SIZE, useListing } from "./use-listing";
import { GridView, ListView } from "./views";

export function ProductListing(props: ProductListingProps) {
  const s = useListing(props);
  const { L, money, compact, panelSheet, scope, visible, products, filtering, active, activeIndex, selected, toast } = s;
  const title = scope.kind === "inventory" ? L.inventory : scope.kind === "channel" ? channelName(L, scope.channel) : (props.title ?? L.products);
  const countLabel = filtering ? `${visible.length} ${L.of} ${products.length}` : `${visible.length} ${L.productsCount}`;
  const viewProps = {
    L, money, selected, activeId: s.activeId, sort: s.sort, compact,
    onOpen: s.openProduct, onToggleSelect: s.toggleSelect,
    onToggleAll: () => s.setSelected((prev) => prev.size === visible.length ? new Set() : new Set(visible.map((p) => p.id))),
    onSortColumn: (next: SortId) => { s.setSort(next); s.resetPage(); },
    onReorder: s.reorder, onDragReorder: s.dragReorder,
  };

  const sidebar = (isCompact: boolean) => (
    <Sidebar
      L={L} storeName={props.storeName ?? "Oakmere"} scope={scope}
      inventoryCount={s.inventoryCount} collections={s.collections}
      activeCollection={s.filters.collections.length === 1 ? s.filters.collections[0] ?? null : null}
      channelCounts={s.channelCounts} collapsed={!isCompact && s.collapsed} compact={isCompact}
      onScope={s.applyScope}
      onCollection={(name) => { s.applyScope({ kind: "products" }); s.setFilters({ ...EMPTY_FILTERS, collections: [name] }); s.setNavSheet(false); s.resetPage(); }}
      onToggleCollapsed={() => s.setCollapsed((v) => !v)}
      onNotice={(m) => s.showToast({ message: m })}
    />
  );

  const details = active && (
    <DetailsPanel
      key={active.id} L={L} product={active} index={activeIndex} total={visible.length}
      colors={s.colors} money={money} compact={compact}
      onPrev={() => visible[activeIndex - 1] && s.setActiveId(visible[activeIndex - 1]!.id)}
      onNext={() => visible[activeIndex + 1] && s.setActiveId(visible[activeIndex + 1]!.id)}
      onChange={s.updateProduct}
    />
  );

  return (
    <div ref={s.rootRef} className={cn("relative flex h-full min-h-0 w-full overflow-hidden bg-surface-muted text-foreground", props.className)}>
      {!compact && (
        <aside className={cn("h-full shrink-0 transition-[width] duration-300", s.collapsed ? "w-14" : "w-[248px]")} aria-label={L.products}>
          {sidebar(false)}
        </aside>
      )}
      {compact && s.navSheet && (
        <div className="absolute inset-0 z-50">
          <button type="button" aria-label={L.closeNavigation} onClick={() => s.setNavSheet(false)} className="absolute inset-0 bg-foreground/30" />
          <aside className="absolute inset-y-0 start-0 w-[287px] max-w-[85%] bg-surface-muted shadow-2xl" aria-label={L.products}>
            {sidebar(true)}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 gap-2 py-2 pe-2 max-[899px]:p-0">
        <main className="@container flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-border-subtle bg-surface max-[899px]:rounded-none max-[899px]:border-0">
          <header className="flex h-[80px] shrink-0 items-center gap-2 px-8 max-[899px]:h-14 max-[899px]:px-1.5">
            {compact && (
              <button type="button" aria-label={L.openNavigation} onClick={() => s.setNavSheet(true)}
                className="flex size-11 shrink-0 items-center justify-center rounded-[14px] text-secondary outline-none transition hover:bg-foreground/[0.04] focus-visible:ring-2 focus-visible:ring-accent">
                <Menu size={18} strokeWidth={1.5} aria-hidden="true" />
              </button>
            )}
            <h1 className="flex min-w-0 items-baseline gap-2">
              {scope.kind === "channel" && (
                <span className="flex items-center gap-1 text-[13px] text-muted max-[899px]:hidden">
                  <bdi>{L.products}</bdi>
                  <ChevronRight size={13} strokeWidth={1.5} aria-hidden="true" className="rtl:-scale-x-100" />
                </span>
              )}
              <span className="truncate text-xl font-[450]"><bdi>{title}</bdi></span>
              {!compact && <span className="shrink-0 text-xs text-muted tabular-nums"><bdi>{countLabel}</bdi></span>}
            </h1>
            <span className="ms-auto flex shrink-0 items-center gap-2">
              <button type="button" aria-label={L.exportCsv} onClick={s.exportCsv}
                className="flex h-8 items-center gap-1.5 rounded-[14px] border border-border-subtle bg-surface px-[13px] text-[13px] outline-none transition hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.97] max-[899px]:size-11 max-[899px]:justify-center max-[899px]:px-0">
                <Download size={15} strokeWidth={1.5} aria-hidden="true" />
                {!compact && <bdi>{L.export}</bdi>}
              </button>
              <button type="button" aria-label={L.addProduct} onClick={s.addProduct}
                className="flex h-8 items-center gap-1.5 rounded-[14px] bg-accent px-3.5 text-[13px] text-white outline-none transition hover:bg-accent-strong focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.97] max-[899px]:size-11 max-[899px]:justify-center max-[899px]:px-0">
                <Plus size={15} strokeWidth={2} aria-hidden="true" />
                {!compact && <bdi>{L.addProduct}</bdi>}
              </button>
              <button type="button" aria-label={active ? L.hideProduct : L.showProduct}
                onClick={() => s.setActiveId(active ? null : visible[0]?.id ?? null)}
                className={cn("flex size-8 items-center justify-center rounded-[14px] text-secondary outline-none transition hover:bg-foreground/[0.04] focus-visible:ring-2 focus-visible:ring-accent max-[899px]:size-11", active && !panelSheet && "bg-accent/10 text-accent")}>
                <PanelRight size={16} strokeWidth={1.5} aria-hidden="true" className="rtl:-scale-x-100" />
              </button>
            </span>
          </header>

          <div className="shrink-0 px-8 pb-4 pt-[13px] max-[899px]:px-4 max-[899px]:pt-2">
            <div className="mx-auto w-full max-w-[864px]">
              <Toolbar
                L={L} query={s.query} searchRef={s.searchRef} compact={compact}
                onQuery={(q) => { s.setQuery(q); s.resetPage(); }}
                status={s.status} panelOpen={!!active && !panelSheet}
                onStatus={(next) => { s.setStatus(next); s.resetPage(); }}
                filters={s.filters} onFilters={(f) => { s.setFilters(f); s.resetPage(); }}
                collections={s.collections}
                colors={s.colors.map((c) => ({ ...c, count: products.filter((p) => p.colors.includes(c.id)).length }))}
                sizes={s.sizeOptions.map((s) => ({ name: s, count: products.filter((p) => p.sizes.includes(s)).length }))}
                priceBounds={s.priceBounds} money={money}
                sort={s.sort} onSort={(next) => { s.setSort(next); s.resetPage(); }}
                view={s.view} onView={s.setView}
                page={s.safePage} pageCount={s.pageCount}
                rangeLabel={s.view === "grid" && visible.length > 0 ? `${s.safePage * PAGE_SIZE + 1}–${Math.min(visible.length, s.safePage * PAGE_SIZE + PAGE_SIZE)} ${L.of} ${visible.length}` : null}
                onPage={s.setPage} onClearAll={s.clearAll} showClear={filtering}
              />
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className={cn("mx-auto w-full px-8 pb-[88px] pt-2 max-[899px]:px-2.5", s.view === "grid" ? "max-w-[944px]" : "max-w-[1056px]")}>
              {s.view === "grid" ? <GridView {...viewProps} items={s.pageItems} /> : <ListView {...viewProps} items={s.pageItems} />}
            </div>
          </div>
        </main>

        {active && !panelSheet && (
          <aside className="w-[340px] shrink-0 overflow-hidden rounded-xl border border-border-subtle bg-surface" aria-label={active.name}>
            {details}
          </aside>
        )}
      </div>

      {active && panelSheet && (
        <div className="absolute inset-0 z-50 flex flex-col justify-end">
          <button type="button" aria-label={L.closeProduct} onClick={() => s.setActiveId(null)} className="absolute inset-0 bg-foreground/30" />
          <div className="relative mt-14 flex min-h-0 flex-1 flex-col overflow-hidden rounded-t-3xl bg-surface shadow-2xl" role="dialog" aria-label={active.name}>
            <button type="button" onClick={() => s.setActiveId(null)}
              className="mt-4 flex h-11 shrink-0 items-center gap-2 border-b border-border-subtle px-3 text-[13px] text-secondary outline-none transition hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent">
              <ArrowLeft size={15} strokeWidth={1.5} aria-hidden="true" className="rtl:-scale-x-100" />
              <bdi>{L.back}</bdi>
            </button>
            <div className="min-h-0 flex-1">{details}</div>
          </div>
        </div>
      )}

      {selected.size > 0 && (
        <div className="absolute bottom-[25px] end-2 start-[247px] z-40 mx-auto flex w-fit max-w-[calc(100%-2rem)] items-center gap-0.5 rounded-2xl border border-border bg-surface py-[5px] pe-1.5 ps-4 shadow-xl max-[899px]:end-0 max-[899px]:start-0" role="toolbar" aria-label={`${selected.size} ${L.selectedSuffix}`}>
          <span className="shrink-0 text-[13px] tabular-nums"><bdi>{selected.size} {L.selectedSuffix}</bdi></span>
          <span aria-hidden="true" className="mx-2 h-5 w-px shrink-0 bg-border" />
          {([
            [Check, L.setActive, () => s.bulkSetStatus("active", L.setActive)],
            [FilePen, L.moveToDrafts, () => s.bulkSetStatus("draft", L.moveToDrafts)],
            [ArchiveBox, L.archive, () => s.bulkSetStatus("archived", L.archive)],
          ] as const).map(([Icon, label, run]) => (
            <button key={label} type="button" onClick={run} aria-label={label}
              className="flex h-8 items-center gap-2.5 rounded-lg px-[11px] text-[13px] font-medium text-foreground outline-none transition hover:bg-foreground/[0.04] focus-visible:ring-2 focus-visible:ring-accent">
              <Icon size={15} strokeWidth={1.5} aria-hidden="true" />
              <span className="max-[640px]:hidden"><bdi>{label}</bdi></span>
            </button>
          ))}
          <button type="button" aria-label={L.clear} onClick={() => s.setSelected(new Set())}
            className="flex size-8 items-center justify-center rounded-lg text-secondary outline-none transition hover:bg-foreground/[0.04] focus-visible:ring-2 focus-visible:ring-accent">
            <X size={15} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      )}

      {toast && (
        <div className="absolute inset-x-0 bottom-5 z-40 mx-auto flex w-fit max-w-[calc(100%-2rem)] items-center gap-3 rounded-full bg-foreground py-2 pe-2 ps-4 text-background shadow-xl" role="s.status">
          <span className="text-[13px]"><bdi>{toast.message}</bdi></span>
          {toast.undo && (
            <button type="button" onClick={() => { toast.undo?.(); s.setToast(null); }}
              className="rounded-full px-2 py-1 text-[13px] font-medium outline-none transition hover:bg-background/15 focus-visible:ring-2 focus-visible:ring-background">
              <bdi>{L.undo}</bdi>
            </button>
          )}
          <button type="button" aria-label={L.clear} onClick={() => s.setToast(null)}
            className="flex size-7 items-center justify-center rounded-full outline-none transition hover:bg-background/15 focus-visible:ring-2 focus-visible:ring-background">
            <X size={14} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      )}
      <span className="sr-only" role="s.status" aria-live="polite">
        {toast?.message ?? ""}
      </span>
    </div>
  );
}
