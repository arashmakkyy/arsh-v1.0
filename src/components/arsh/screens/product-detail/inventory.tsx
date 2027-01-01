import { Download, Truck } from "lucide-react";
import { cardClass, focusRing, outlineButton, sectionTitle } from "./classes";
import { fill } from "./labels";
import { PersonOrb } from "./marks";
import type { ProductModel } from "./state";
import { StockStatus } from "./ui";
import { stockText } from "./variants";

function StatCell({
  label,
  value,
  sub,
  last = false,
}: {
  label: string;
  value: string;
  sub: string;
  last?: boolean;
}) {
  return (
    <div className={`px-4 py-3.5 ${last ? "" : "border-e border-border-subtle"}`}>
      <p className="text-xs leading-[17px] text-secondary">{label}</p>
      <p className="mt-0.5 font-[family-name:var(--font-display)] text-xl font-medium leading-[26px] tracking-[-0.02em] tabular-nums text-foreground">
        {value}
      </p>
      <p className="text-xs leading-[17px] text-muted">{sub}</p>
    </div>
  );
}

export function Inventory({ model }: { model: ProductModel }) {
  const { labels, insights } = model;
  const transfer = insights.transfer;
  const incoming = transfer && !model.transferReceived ? transfer.units : 0;

  return (
    <div className="mx-auto w-full max-w-[984px] px-4 pb-10 pt-5 min-[700px]:px-6 min-[1080px]:px-0 min-[1080px]:pt-[35px]">
      <section
        aria-label={labels.inventory}
        className={`${cardClass} grid grid-cols-2 overflow-hidden min-[700px]:grid-cols-4`}
      >
        <StatCell
          label={labels.onHand}
          value={String(model.totalOnHand)}
          sub={fill(labels.acrossLocations, { count: model.locations.length })}
        />
        <StatCell
          label={labels.committedLabel}
          value={String(model.totalCommitted)}
          sub={labels.inUnfulfilled}
        />
        <StatCell
          label={labels.availableLabel}
          value={String(model.totalAvailable)}
          sub={labels.readyToSell}
        />
        <StatCell
          label={labels.incoming}
          value={String(incoming)}
          sub={transfer ? fill(labels.expected, { date: transfer.expected }) : ""}
          last
        />
      </section>

      {transfer ? (
        <section className={`${cardClass} mt-4 flex items-center gap-3 px-4 py-3.5`}>
          <Truck className="size-4 shrink-0 text-secondary" strokeWidth={1.6} aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium leading-[19px] text-foreground">
              <bdi dir="ltr">
                {fill(labels.transferFrom, {
                  id: transfer.id,
                  from: transfer.from,
                  to: transfer.to,
                })}
              </bdi>
            </span>
            <span className="block truncate text-xs leading-[17px] text-muted">
              <bdi dir="ltr">{transfer.lines}</bdi>
            </span>
          </span>
          <button
            type="button"
            disabled={model.transferReceived}
            onClick={() => {
              model.setTransferReceived(true);
              model.changeStock(
                "oat-large",
                "brooklyn",
                (model.stock["oat-large"]?.brooklyn ?? 0) + 12,
              );
              model.changeStock(
                "charcoal-large",
                "brooklyn",
                (model.stock["charcoal-large"]?.brooklyn ?? 0) + 8,
              );
              model.showToast(labels.received);
            }}
            className={`${outlineButton} ${focusRing} disabled:opacity-50`}
          >
            <Download className="size-3.5" strokeWidth={1.6} aria-hidden />
            {model.transferReceived ? labels.received : labels.markReceived}
          </button>
        </section>
      ) : null}

      <section aria-label={labels.stockByLocation} className={`${cardClass} mt-4 px-4 pb-1 pt-[14px]`}>
        <div className="flex items-baseline justify-between gap-3">
          <h2 className={sectionTitle}>{labels.stockByLocation}</h2>
          <span className="text-xs text-muted max-[699px]:hidden">{labels.openVariantHint}</span>
        </div>
        <div className="mt-[20px] grid grid-cols-[minmax(0,1fr)_56px_56px_84px] items-center gap-3 px-2 pb-[12px] text-xs leading-[17px] text-muted min-[700px]:grid-cols-[323px_202px_224px_59px_96px] min-[700px]:px-0">
          <span>{labels.variant}</span>
          {model.locations.map((loc) => (
            <span key={loc.id} className="truncate">
              <bdi dir="ltr">{loc.name}</bdi>
            </span>
          ))}
          <span className="text-end max-[699px]:hidden">{labels.committedLabel}</span>
          <span className="text-end">{labels.available}</span>
        </div>
        {model.variants.map((variant) => {
          const selected = variant.id === model.variantId;
          return (
            <button
              key={variant.id}
              type="button"
              aria-selected={selected}
              onClick={() => {
                model.selectVariant(variant.id);
                model.setPanelOpen(true);
                model.setSheetOpen(true);
              }}
              className={`grid h-[52px] w-full grid-cols-[minmax(0,1fr)_56px_56px_84px] items-center gap-3 rounded-[10px] px-2 text-start text-sm transition-colors min-[700px]:-mx-[14px] min-[700px]:w-[calc(100%+28px)] min-[700px]:grid-cols-[323px_202px_224px_59px_96px] min-[700px]:px-[14px] ${focusRing} ${
                selected ? "bg-accent/[0.08] dark:bg-surface-muted" : "hover:bg-surface-muted"
              }`}
            >
              <span className="flex min-w-0 items-center gap-3 min-[700px]:gap-[17px]">
                <img src={variant.image} alt="" className="size-8 shrink-0 rounded-[8px] object-cover" />
                <span className="truncate text-foreground">
                  <bdi dir="ltr">{variant.name}</bdi>
                </span>
              </span>
              {model.locations.map((loc) => (
                <span key={loc.id} className="tabular-nums text-foreground">
                  {model.stock[variant.id]?.[loc.id] ?? 0}
                </span>
              ))}
              <span className="text-end tabular-nums text-secondary max-[699px]:hidden">
                {variant.committed}
              </span>
              <span className="flex items-center justify-end gap-1.5">
                <StockStatus state={variant.state} text="" />
                <span className="tabular-nums text-foreground">{variant.available}</span>
                <span className="sr-only">{stockText(model, variant.state, variant.available)}</span>
              </span>
            </button>
          );
        })}
      </section>

      <section aria-label={labels.history} className={`${cardClass} mt-4 px-4 pb-2 pt-4`}>
        <h2 className={sectionTitle}>{labels.history}</h2>
        <div className="mt-2">
          {model.history.map((entry) => (
            <div
              key={entry.id}
              className="flex min-h-12 items-center gap-3 border-b border-border-subtle py-2 last:border-b-0"
            >
              <PersonOrb hue={entry.hue} size={24} />
              <p className="min-w-0 flex-1 text-sm leading-[19px] text-secondary">
                <span className="font-medium text-foreground">
                  <bdi dir="ltr">{entry.actor}</bdi>
                </span>{" "}
                <bdi dir="ltr">{entry.text}</bdi>
              </p>
              <span className="shrink-0 text-xs tabular-nums text-muted">
                <bdi dir="ltr">{entry.when}</bdi>
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
