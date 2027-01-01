import {
  Armchair, BarChart3, BedDouble, ChevronDown, CircleDashed, Home, Lamp, Link2,
  Package, PanelLeft, Percent, ReceiptText, Store, Trash2, Users, Warehouse,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "./cn";
import { CHANNEL_ORDER, CHANNEL_SYNC } from "./data";
import type { ListingLabels } from "./labels";
import { ChannelMark, Orb, SeedMark } from "./marks";
import type { ChannelId } from "./types";
import { Switch } from "./ui";

export type Scope =
  | { kind: "products" }
  | { kind: "inventory" }
  | { kind: "channel"; channel: ChannelId };

const COLLECTION_GLYPHS: Record<string, typeof Armchair> = {
  Seating: Armchair, Lighting: Lamp, Textiles: BedDouble, Tableware: Trash2, Furniture: Store,
};

export function channelName(L: ListingLabels, c: ChannelId): string {
  return c === "online" ? L.onlineStore : c === "instagram" ? L.instagram : c === "tiktok" ? L.tiktokShop : L.amazon;
}

interface Props {
  L: ListingLabels;
  storeName: string;
  scope: Scope;
  inventoryCount: number;
  collections: Array<{ name: string; count: number }>;
  activeCollection: string | null;
  channelCounts: Record<ChannelId, number>;
  collapsed: boolean;
  compact: boolean;
  onScope: (s: Scope) => void;
  onCollection: (name: string) => void;
  onToggleCollapsed: () => void;
  onNotice: (message: string) => void;
}

export function Sidebar(p: Props) {
  const { L, collapsed, compact } = p;
  const [collectionsOpen, setCollectionsOpen] = useState(true);
  const [channelsOpen, setChannelsOpen] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [salesNumbers, setSalesNumbers] = useState(true);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [menuOpen]);

  const rowH = compact ? "h-11" : "h-8";
  const row = (active: boolean) =>
    cn(
      "flex w-full items-center gap-2.5 rounded-[10px] px-2.5 text-[13px] outline-none transition",
      rowH,
      active
        ? "bg-accent/10 font-medium text-accent"
        : "text-secondary hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.04]",
      collapsed && "flex-col justify-center gap-0 px-0",
    );
  const count = (n: number) => (
    <span className={cn("text-xs text-muted tabular-nums", collapsed ? "" : "ms-auto")} dir="ltr">
      {n}
    </span>
  );
  const section = (label: string, open: boolean, toggle: () => void) =>
    !collapsed && (
      <button
        type="button"
        aria-expanded={open}
        onClick={toggle}
        className={cn(
          "mt-[19px] flex items-center gap-1.5 rounded-lg px-2 text-xs text-muted outline-none transition hover:text-secondary focus-visible:ring-2 focus-visible:ring-accent",
          compact ? "h-11" : "h-[22px]",
        )}
      >
        <Package size={14} strokeWidth={1.5} aria-hidden="true" />
        <bdi>{label}</bdi>
        <ChevronDown size={13} strokeWidth={1.5} aria-hidden="true" className={cn("transition-transform", !open && "-rotate-90 rtl:rotate-90")} />
      </button>
    );

  const menuItems = [
    { icon: Home, label: L.home }, { icon: ReceiptText, label: L.orders },
    { icon: Users, label: L.customers }, { icon: Percent, label: L.discounts },
    { icon: BarChart3, label: L.analytics }, { icon: Link2, label: L.copyStoreLink },
    { icon: CircleDashed, label: L.resetDemoData },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div ref={menuRef} className="relative shrink-0 px-2 pt-3">
        <div className={cn("flex items-center", collapsed && "flex-col gap-1")}>
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className={cn(
              "flex min-w-0 flex-1 items-center gap-2 rounded-[14px] px-1.5 text-start outline-none transition hover:bg-foreground/[0.04] focus-visible:ring-2 focus-visible:ring-accent",
              compact ? "h-11" : "h-10",
              menuOpen && "bg-accent/10",
            )}
          >
            <SeedMark />
            {!collapsed && (
              <>
                <span className="truncate text-[13px] font-medium text-foreground"><bdi>{p.storeName}</bdi></span>
                <ChevronDown size={14} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
              </>
            )}
          </button>
          {!compact && (
            <button
              type="button"
              aria-label={collapsed ? L.expandSidebar : L.collapseSidebar}
              onClick={p.onToggleCollapsed}
              className="flex size-8 shrink-0 items-center justify-center rounded-[14px] text-secondary outline-none transition hover:bg-foreground/[0.04] focus-visible:ring-2 focus-visible:ring-accent"
            >
              <PanelLeft size={16} strokeWidth={1.5} aria-hidden="true" className="rtl:-scale-x-100" />
            </button>
          )}
        </div>
        {menuOpen && (
          <div role="menu" className="absolute start-2 top-full z-40 mt-1 w-[280px] rounded-2xl border border-border bg-surface p-1.5 shadow-xl">
            <div className="flex h-9 items-center gap-2.5 rounded-[10px] px-2.5 text-[13px] text-foreground">
              <BarChart3 size={16} strokeWidth={1.5} className="text-secondary" aria-hidden="true" />
              <span className="flex-1"><bdi>{L.salesNumbers}</bdi></span>
              <Switch on={salesNumbers} onToggle={() => setSalesNumbers((v) => !v)} label={L.salesNumbers} />
            </div>
            {menuItems.map(({ icon: Icon, label }) => (
              <button
                key={label}
                type="button"
                role="menuitem"
                onClick={() => { setMenuOpen(false); p.onNotice(label); }}
                className="flex h-9 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-start text-[13px] text-foreground outline-none transition hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.04]"
              >
                <Icon size={16} strokeWidth={1.5} className="text-secondary" aria-hidden="true" />
                <bdi>{label}</bdi>
              </button>
            ))}
          </div>
        )}
      </div>

      <nav className="mt-[14px] min-h-0 flex-1 overflow-y-auto px-2 pb-2" aria-label={L.products}>
        <button type="button" onClick={() => p.onScope({ kind: "products" })} className={row(p.scope.kind === "products" && !p.activeCollection)} aria-current={p.scope.kind === "products" ? "page" : undefined}>
          <Package size={16} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
          {!collapsed && <span className="truncate"><bdi>{L.products}</bdi></span>}
        </button>
        <button type="button" onClick={() => p.onScope({ kind: "inventory" })} className={cn(row(p.scope.kind === "inventory"), "mt-0.5")}>
          <Warehouse size={16} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
          {!collapsed && <span className="truncate"><bdi>{L.inventory}</bdi></span>}
          {count(p.inventoryCount)}
        </button>

        {section(L.collections, collectionsOpen, () => setCollectionsOpen((v) => !v))}
        {(collectionsOpen || collapsed) &&
          p.collections.map((c, i) => {
            const Icon = COLLECTION_GLYPHS[c.name] ?? Package;
            return (
              <button key={c.name} type="button" onClick={() => p.onCollection(c.name)} className={cn(row(p.activeCollection === c.name), i === 0 ? "mt-[5px]" : "mt-0.5")}>
                <Icon size={16} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
                {!collapsed && <span className="truncate"><bdi>{c.name}</bdi></span>}
                {count(c.count)}
              </button>
            );
          })}

        {section(L.salesChannels, channelsOpen, () => setChannelsOpen((v) => !v))}
        {(channelsOpen || collapsed) &&
          CHANNEL_ORDER.map((c, i) => (
            <button
              key={c}
              type="button"
              aria-label={`${channelName(L, c)}, ${p.channelCounts[c]} listed, ${CHANNEL_SYNC[c]}`}
              onClick={() => p.onScope({ kind: "channel", channel: c })}
              className={cn(row(p.scope.kind === "channel" && p.scope.channel === c), i === 0 ? "mt-[5px]" : "mt-[1px]")}
            >
              <ChannelMark channel={c} />
              {!collapsed && <span className="truncate"><bdi>{channelName(L, c)}</bdi></span>}
              {count(p.channelCounts[c])}
            </button>
          ))}
      </nav>

      <div className={cn("flex shrink-0 items-center gap-2.5 px-3.5 pb-3.5 pt-2", collapsed && "justify-center px-0")}>
        <Orb />
        {!collapsed && (
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-[13px] font-medium text-foreground"><bdi>Sofia Ramirez</bdi></span>
            <span className="block truncate text-xs text-muted" dir="ltr">sofia@oakmere.co</span>
          </span>
        )}
      </div>
    </div>
  );
}
