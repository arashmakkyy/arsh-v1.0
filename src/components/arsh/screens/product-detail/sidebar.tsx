import { Box, ChevronDown, Eye, FileText, History, PanelLeft, Warehouse, X } from "lucide-react";
import { focusRing, scrollArea } from "./classes";
import { PersonOrb, StoreMark } from "./marks";
import type { ProductModel } from "./state";

export function Sidebar({ model }: { model: ProductModel }) {
  const { labels, collapsed, navOpen } = model;
  const expanded = !collapsed || navOpen;
  const nav = [
    { id: "all", label: labels.allProducts, count: 6, icon: Box, active: true },
    { id: "published", label: labels.published, count: 5, icon: Eye, active: false },
    { id: "low", label: labels.lowStock, count: 2, icon: Warehouse, active: false },
    { id: "drafts", label: labels.drafts, count: 1, icon: FileText, active: false },
  ];
  const recentRows = [
    {
      id: model.product.id,
      name: model.title,
      image: model.finish.images[0]?.src ?? "",
      active: true,
    },
    ...model.recent.map((r) => ({ id: r.id, name: r.name, image: r.image, active: false })),
  ];

  return (
    <>
      {navOpen ? (
        <button
          type="button"
          aria-label={labels.closeNavigation}
          onClick={() => model.setNavOpen(false)}
          className="fixed inset-0 z-40 bg-foreground/30 min-[900px]:hidden"
        />
      ) : null}
      <aside
        aria-label={model.storeName}
        className={`${
          navOpen
            ? "fixed inset-y-0 start-0 z-50 flex w-[280px] shadow-floating"
            : "hidden"
        } shrink-0 flex-col overflow-hidden bg-surface-muted dark:bg-background min-[900px]:static min-[900px]:flex min-[900px]:shadow-none ${
          collapsed ? "min-[900px]:w-14" : "min-[900px]:w-[248px]"
        }`}
      >
        <div className="flex shrink-0 items-center gap-1 px-2 pt-3">
          <button
            type="button"
            aria-label={expanded ? undefined : labels.expandSidebar}
            onClick={() => {
              if (collapsed) model.setCollapsed(false);
            }}
            className={`flex h-10 min-w-0 flex-1 items-center gap-2 rounded-[14px] ps-1 text-start ${focusRing} ${
              expanded ? "" : "justify-center ps-0"
            }`}
          >
            <StoreMark size={28} />
            {expanded ? (
              <>
                <span className="truncate text-sm font-medium leading-[19px] text-foreground">
                  <bdi dir="ltr">{model.storeName}</bdi>
                </span>
                <ChevronDown className="size-3.5 shrink-0 text-muted" strokeWidth={1.6} aria-hidden />
              </>
            ) : null}
          </button>
          {expanded ? (
            <button
              type="button"
              aria-label={labels.collapseSidebar}
              onClick={() => {
                model.setCollapsed(true);
                model.setNavOpen(false);
              }}
              className={`grid size-8 shrink-0 place-items-center rounded-[14px] text-secondary hover:bg-surface hover:text-foreground ${focusRing}`}
            >
              <PanelLeft className="size-4 rtl:-scale-x-100" strokeWidth={1.6} aria-hidden />
            </button>
          ) : null}
          {navOpen ? (
            <button
              type="button"
              aria-label={labels.closeNavigation}
              onClick={() => model.setNavOpen(false)}
              className={`grid size-8 shrink-0 place-items-center rounded-[14px] text-secondary hover:bg-surface ${focusRing} min-[900px]:hidden`}
            >
              <X className="size-4" strokeWidth={1.6} aria-hidden />
            </button>
          ) : null}
        </div>

        <nav aria-label={labels.products} className="mt-3 flex shrink-0 flex-col gap-[2px] px-2">
          {nav.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-label={`${item.label}, ${item.count}`}
              aria-current={item.active ? "page" : undefined}
              className={`flex h-8 items-center gap-2.5 rounded-[10px] px-2.5 text-sm leading-[19px] transition-colors ${focusRing} ${
                expanded ? "" : "justify-center px-0"
              } ${
                item.active
                  ? "bg-accent/[0.09] text-accent"
                  : "text-foreground hover:bg-surface"
              }`}
            >
              <item.icon className="size-4 shrink-0" strokeWidth={1.6} aria-hidden />
              {expanded ? (
                <>
                  <span className="min-w-0 flex-1 truncate text-start">{item.label}</span>
                  <span className={`text-xs tabular-nums ${item.active ? "" : "text-muted"}`}>
                    {item.count}
                  </span>
                </>
              ) : null}
            </button>
          ))}
        </nav>

        <div className={`mt-5 min-h-0 flex-1 px-2 ${scrollArea}`}>
          <button
            type="button"
            aria-label={expanded ? labels.recentlyEdited : `${labels.recentlyEdited}, ${labels.expandSidebar.toLowerCase()}`}
            onClick={() => {
              if (collapsed) model.setCollapsed(false);
            }}
            className={`flex h-8 w-full items-center gap-2 rounded-[10px] px-2.5 text-xs text-secondary ${focusRing} ${
              expanded ? "" : "justify-center px-0"
            }`}
          >
            <History className="size-4 shrink-0" strokeWidth={1.6} aria-hidden />
            {expanded ? (
              <>
                <span className="min-w-0 flex-1 truncate text-start">{labels.recentlyEdited}</span>
                <ChevronDown className="size-3.5 shrink-0 text-muted" strokeWidth={1.6} aria-hidden />
              </>
            ) : null}
          </button>
          {expanded ? (
          <div className="mt-1 flex flex-col gap-[1px]">
            {recentRows.map((row) => (
              <button
                key={row.id}
                type="button"
                aria-current={row.active ? "page" : undefined}
                className={`flex h-8 items-center gap-2.5 rounded-[8px] px-2.5 text-sm leading-[19px] transition-colors ${focusRing} ${
                  expanded ? "" : "justify-center px-0"
                } ${
                  row.active
                    ? "bg-accent/[0.09] text-accent"
                    : "text-foreground hover:bg-surface"
                }`}
              >
                <img
                  src={row.image}
                  alt=""
                  className="size-5 shrink-0 rounded-[5px] object-cover"
                />
                {expanded ? (
                  <span className="min-w-0 flex-1 truncate text-start">
                    <bdi dir="ltr">{row.name}</bdi>
                  </span>
                ) : null}
              </button>
            ))}
          </div>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-2.5 px-3 pb-4 pt-2">
          <PersonOrb hue={255} size={26} />
          {expanded ? (
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium leading-[17px] text-foreground">
                <bdi dir="ltr">Sofia Ramirez</bdi>
              </span>
              <span className="block truncate text-xs leading-[15px] text-muted">
                <bdi dir="ltr">sofia@fernhill.co</bdi>
              </span>
            </span>
          ) : null}
        </div>
      </aside>
    </>
  );
}
