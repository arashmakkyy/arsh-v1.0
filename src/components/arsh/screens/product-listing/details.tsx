import { ChevronDown, ChevronUp, ImageOff, Minus, Package, Plus } from "lucide-react";
import { useState } from "react";
import { cn } from "./cn";
import { CHANNEL_ORDER } from "./data";
import type { ListingLabels } from "./labels";
import { ChannelMark, Orb } from "./marks";
import { channelName } from "./sidebar";
import type { ListingColor, ListingProduct, ProductStatus } from "./types";
import { Switch, stockState, totalStock } from "./ui";

interface Props {
  L: ListingLabels;
  product: ListingProduct;
  index: number;
  total: number;
  colors: ListingColor[];
  money: (n: number) => string;
  onPrev: () => void;
  onNext: () => void;
  onChange: (p: ListingProduct) => void;
  compact: boolean;
}

export function DetailsPanel(p: Props) {
  const { L, product: item } = p;
  const [photo, setPhoto] = useState<0 | 1>(0);
  const [editingPrice, setEditingPrice] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const state = stockState(item);
  const total = totalStock(item);
  const channels = item.channels ?? ["online"];
  const sales = item.sales14 ?? [];
  const maxSale = Math.max(1, ...sales);
  const hero = photo === 1 && item.hoverImage ? item.hoverImage : item.image;
  const sizes = item.sizes.length ? item.sizes : ["M"];
  const stockOf = (s: string) => item.stock?.[s] ?? (item.inStock ? 12 : 0);

  const setStock = (size: string, next: number) => {
    const stock = { ...(item.stock ?? {}), [size]: Math.max(0, next) };
    p.onChange({ ...item, stock, inStock: Object.values(stock).reduce((a, b) => a + b, 0) > 0 });
  };
  const toggleChannel = (c: (typeof CHANNEL_ORDER)[number]) => {
    const next = channels.includes(c) ? channels.filter((x) => x !== c) : [...channels, c];
    p.onChange({ ...item, channels: CHANNEL_ORDER.filter((x) => next.includes(x)) });
  };

  const navBtn = "flex size-7 items-center justify-center rounded-lg text-secondary outline-none transition hover:bg-foreground/[0.04] focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-35";

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className={cn("flex shrink-0 items-center gap-0.5 px-3", p.compact ? "pt-4" : "pt-3")}>
        <button type="button" aria-label={L.previousProduct} disabled={p.index <= 0} onClick={p.onPrev} className={navBtn}>
          <ChevronUp size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <button type="button" aria-label={L.nextProduct} disabled={p.index >= p.total - 1} onClick={p.onNext} className={navBtn}>
          <ChevronDown size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <span className="ms-1.5 text-xs text-muted tabular-nums" dir="ltr">{p.index + 1} {L.of} {p.total}</span>
      </div>

      <div className={cn("min-h-0 flex-1 overflow-y-auto pb-6", p.compact ? "px-2.5 pt-[19px]" : "px-4 pt-7")}>
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-muted">
          {hero ? (
            <img src={hero} alt={item.alt} className="size-full object-cover" draggable={false} />
          ) : (
            <span className="flex size-full items-center justify-center text-muted">
              <ImageOff size={32} strokeWidth={1.5} aria-hidden="true" />
            </span>
          )}
          <span className="absolute bottom-2.5 start-2.5 flex gap-1.5">
            {([0, 1] as const).map((i) => (
              <button
                key={i} type="button"
                aria-label={i === 0 ? L.productPhoto : L.detailPhoto}
                aria-pressed={photo === i}
                onClick={() => setPhoto(i)}
                className={cn(
                  "size-10 overflow-hidden rounded-lg bg-surface-muted outline-none transition focus-visible:ring-2 focus-visible:ring-accent",
                  photo === i ? "ring-2 ring-white" : "opacity-80 ring-1 ring-white/60 hover:opacity-100",
                )}
              >
                {(i === 0 ? item.image : item.hoverImage ?? item.image) ? (
                  <img src={i === 0 ? item.image : item.hoverImage ?? item.image} alt="" className="size-full object-cover" draggable={false} />
                ) : (
                  <span className="flex size-full items-center justify-center text-muted"><ImageOff size={15} strokeWidth={1.5} aria-hidden="true" /></span>
                )}
              </button>
            ))}
          </span>
        </div>

        {editingName ? (
          <input
            autoFocus defaultValue={item.name} aria-label={item.name}
            onBlur={(e) => { setEditingName(false); if (e.target.value.trim()) p.onChange({ ...item, name: e.target.value.trim() }); }}
            onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
            className="mt-4 w-full rounded-lg bg-surface-muted px-2 py-1 text-[18px] font-medium leading-6 text-foreground outline-none ring-2 ring-accent"
          />
        ) : (
          <h2 className="mt-4">
            <button type="button" onClick={() => setEditingName(true)} className="text-start text-[18px] font-medium leading-6 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent">
              <bdi>{item.name}</bdi>
            </button>
          </h2>
        )}
        <p className="mt-1 text-xs text-muted">
          <bdi dir="ltr">{item.sku ?? ""}</bdi>
          {item.category ? <> · <bdi>{item.category}</bdi></> : null}
          {item.updated ? <> · <bdi>{L.updatedPrefix} {item.updated}</bdi></> : null}
        </p>

        <div role="group" aria-label={L.status} className="mt-7 flex rounded-[14px] bg-surface-muted p-[3px]">
          {(["active", "draft", "archived"] as ProductStatus[]).map((s) => (
            <button
              key={s} type="button" aria-pressed={(item.status ?? "active") === s}
              onClick={() => p.onChange({ ...item, status: s, channels: s === "active" ? channels : [] })}
              className={cn(
                "h-[30px] flex-1 rounded-[11px] text-[13px] outline-none transition focus-visible:ring-2 focus-visible:ring-accent max-[899px]:h-11",
                (item.status ?? "active") === s ? "bg-surface text-accent shadow-sm" : "text-muted hover:text-secondary",
              )}
            >
              <bdi>{s === "active" ? L.active : s === "draft" ? L.draft : L.archived}</bdi>
            </button>
          ))}
        </div>
        {item.status === "draft" && <p className="mt-2.5 text-xs leading-relaxed text-muted"><bdi>{L.draftNote}</bdi></p>}

        <div className="mt-[21px] grid grid-cols-3 divide-x divide-border-subtle rounded-xl border border-border-subtle rtl:divide-x-reverse">
          <div className="px-3 py-2.5">
            <p className="text-xs font-medium text-muted"><bdi>{L.price}</bdi></p>
            {editingPrice ? (
              <input
                autoFocus type="number" min={0} defaultValue={item.price} aria-label={L.price}
                onBlur={(e) => { setEditingPrice(false); const v = Number(e.target.value); if (v > 0) p.onChange({ ...item, price: v }); }}
                onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
                className="mt-0.5 w-full bg-transparent text-[15px] font-medium text-foreground outline-none ring-2 ring-accent"
              />
            ) : (
              <button type="button" onClick={() => setEditingPrice(true)} className="mt-0.5 flex items-baseline gap-1.5 text-start outline-none focus-visible:ring-2 focus-visible:ring-accent">
                <span className="text-[15px] font-medium text-foreground tabular-nums" dir="ltr">{p.money(item.price)}</span>
                {item.compareAt && (
                  <span className="text-xs text-muted line-through tabular-nums" dir="ltr">{p.money(item.compareAt)}</span>
                )}
              </button>
            )}
          </div>
          <div className="px-3 py-2.5">
            <p className="whitespace-nowrap text-xs font-medium tracking-tight text-muted"><bdi>{L.sold30}</bdi></p>
            <p className="mt-0.5 text-[15px] font-medium text-foreground tabular-nums" dir="ltr">{item.sold30 ?? 0}</p>
          </div>
          <div className="px-3 py-2.5">
            <p className="text-xs font-medium text-muted"><bdi>{L.revenue}</bdi></p>
            <p className="mt-0.5 text-[15px] font-medium text-foreground tabular-nums" dir="ltr">{p.money(item.price * (item.sold30 ?? 0))}</p>
          </div>
        </div>

        <div className="mt-5 flex items-baseline justify-between">
          <h3 className="text-[13px] font-medium text-foreground"><bdi>{L.dailySales}</bdi></h3>
          <span className="text-xs text-muted"><bdi>{L.last14Days}</bdi></span></div>
        {sales.every((v) => v === 0) ? <p className="mt-3 text-[13px] text-muted"><bdi>{L.noSales}</bdi></p> : (
          <div className="mt-[21px] flex h-11 items-end gap-1" aria-hidden="true" dir="ltr">
            {sales.map((v, i) => (
              <span key={i} className="flex-1 rounded-full bg-accent/35 transition-all duration-500"
                style={{ height: v === 0 ? 2 : (v / maxSale) * 56 }} />
            ))}
          </div>
        )}

        <div className="mt-[18px] flex items-baseline justify-between">
          <h3 className="text-[13px] font-medium text-foreground"><bdi>{L.inventory}</bdi></h3>
          <span className={cn("flex items-center gap-1 text-xs tabular-nums", state === "out" ? "text-danger" : state === "low" ? "text-warning" : "text-muted")}>
            <Package size={13} strokeWidth={1.5} aria-hidden="true" />
            <bdi>{state === "out" ? L.outOfStock : state === "low" ? `${L.lowPrefix}, ${total} ${L.leftSuffix}` : `${total} ${L.inStockSuffix}`}</bdi>
          </span>
        </div>
        <div className="mt-2.5 space-y-2">
          {sizes.map((s) => (
            <div key={s} className="flex items-center gap-3">
              <span className="w-16 shrink-0 text-[13px] text-secondary">
                <bdi>{sizes.length === 1 ? L.oneSize : `${L.sizePrefix} ${s}`}</bdi>
              </span>
              <span className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-border" aria-hidden="true">
                <span className={cn("block h-full rounded-full transition-all duration-500", stockOf(s) === 0 ? "bg-transparent" : "bg-success")}
                  style={{ width: `${(stockOf(s) / (stockOf(s) + 22)) * 100}%` }} />
              </span>
              <span className="flex shrink-0 items-center rounded-[11px] border border-border-subtle">
                <button type="button" aria-label={L.removeOne} onClick={() => setStock(s, stockOf(s) - 1)}
                  className="flex size-8 items-center justify-center text-secondary outline-none transition hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent max-[899px]:size-11">
                  <Minus size={14} strokeWidth={1.5} aria-hidden="true" />
                </button>
                <span className="w-6 text-center text-[13px] text-foreground tabular-nums" dir="ltr">{stockOf(s)}</span>
                <button type="button" aria-label={L.addOne} onClick={() => setStock(s, stockOf(s) + 1)}
                  className="flex size-8 items-center justify-center text-secondary outline-none transition hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent max-[899px]:size-11">
                  <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </span>
            </div>
          ))}
        </div>

        {item.colors.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-x-4 gap-y-1.5">
            {item.colors.map((id) => {
              const c = p.colors.find((x) => x.id === id);
              if (!c) return null;
              return (
                <span key={id} className="flex items-center gap-1.5 text-xs text-secondary">
                  <span className="size-3 rounded-full ring-1 ring-border" style={{ background: c.swatch }} aria-hidden="true" />
                  <bdi>{c.name}</bdi>
                </span>
              );
            })}
          </div>
        )}

        <div className="mt-5 flex items-baseline justify-between">
          <h3 className="text-[13px] font-medium text-foreground"><bdi>{L.salesChannels}</bdi></h3>
          <span className="text-xs text-muted tabular-nums" dir="ltr">{channels.length} {L.of} 4</span></div>
        <div className="mt-1.5">
          {CHANNEL_ORDER.map((c) => (
            <div key={c} className="flex h-9 items-center gap-2.5">
              <ChannelMark channel={c} />
              <span className="flex-1 text-[13px] text-foreground"><bdi>{channelName(L, c)}</bdi></span>
              <Switch on={channels.includes(c)} onToggle={() => toggleChannel(c)} label={`${L.listOnPrefix} ${channelName(L, c)}`} />
            </div>
          ))}
        </div>

        {(item.activity ?? []).length > 0 && (
          <>
            <h3 className="mt-5 text-[13px] font-medium text-foreground"><bdi>{L.activity}</bdi></h3>
            <div className="mt-2.5 space-y-3">
              {(item.activity ?? []).map((a, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <Orb size={22} />
                  <span className="min-w-0 flex-1 text-[13px] leading-snug text-secondary"><bdi>{a.text}</bdi></span>
                  <span className="shrink-0 text-xs text-muted"><bdi>{a.date}</bdi></span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
