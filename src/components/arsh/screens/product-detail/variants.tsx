import { Link, Store } from "lucide-react";
import { cardClass, focusRing, sectionTitle } from "./classes";
import { fill } from "./labels";
import { ChannelMark } from "./marks";
import { money, type ProductModel } from "./state";
import { Segmented, StockStatus, Switch } from "./ui";

export function stockText(model: ProductModel, state: string, available: number): string {
  if (state === "in") return model.labels.inStock;
  if (state === "low") return fill(model.labels.lowLeft, { count: available });
  if (state === "backorder") return model.labels.backorder;
  return model.labels.soldOut;
}

export function VariantsCard({ model }: { model: ProductModel }) {
  const { labels } = model;
  const rows = model.variants.filter(
    (v) =>
      (model.finishFilter === "all" || v.finishId === model.finishFilter) &&
      (!model.lowOnly || v.available <= 2),
  );
  return (
    <section aria-label={labels.variants} className={`${cardClass} mt-8 px-4 pb-[5px] pt-[6px] min-[1080px]:mt-[37px]`}>
      <div className="flex flex-wrap items-center gap-3">
        <h2 className={sectionTitle}>
          {labels.variants}{" "}
          <span className="font-normal text-muted">{model.variants.length}</span>
        </h2>
        <div className="ms-auto flex flex-wrap items-center gap-3">
          <Segmented
            label={labels.finish}
            value={model.finishFilter}
            onChange={model.setFinishFilter}
            options={[
              { id: "all", label: labels.all },
              ...model.product.finishes.map((f) => ({ id: f.id, label: f.name })),
            ]}
          />
          <span className="flex items-center gap-2.5">
            <Switch
              checked={model.lowOnly}
              onChange={model.setLowOnly}
              label={labels.lowStock}
            />
            <span className="text-sm text-foreground">{labels.lowStock}</span>
          </span>
        </div>
      </div>

      <div
        role="listbox"
        aria-label={labels.variants}
        aria-activedescendant={`pd-variant-${model.variantId}`}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "j") {
            e.preventDefault();
            model.stepVariant(1);
          } else if (e.key === "ArrowUp" || e.key === "k") {
            e.preventDefault();
            model.stepVariant(-1);
          } else if (e.key === "Enter") {
            model.setPanelOpen(true);
                model.setSheetOpen(true);
          }
        }}
        className={`mt-[25px] outline-none ${focusRing}`}
      >
        <div className="grid grid-cols-[minmax(0,1fr)_64px_76px] items-center gap-3 px-2 pb-1 text-xs leading-[17px] text-muted min-[700px]:grid-cols-[minmax(0,1fr)_170px_182px_170px]">
          <span>{labels.variant}</span>
          <span className="max-[699px]:hidden">{labels.price}</span>
          <span>{labels.available}</span>
          <span className="max-[699px]:hidden">{labels.status}</span>
          <span className="min-[700px]:hidden">{labels.status}</span>
        </div>
        {rows.map((variant) => {
          const selected = variant.id === model.variantId;
          return (
            <button
              key={variant.id}
              id={`pd-variant-${variant.id}`}
              type="button"
              role="option"
              aria-selected={selected}
              onClick={() => {
                model.selectVariant(variant.id);
                model.setPanelOpen(true);
                model.setSheetOpen(true);
              }}
              className={`grid h-12 w-full grid-cols-[minmax(0,1fr)_64px_76px] items-center gap-3 rounded-[10px] px-2 text-start text-sm transition-colors min-[700px]:grid-cols-[minmax(0,1fr)_170px_182px_170px] ${focusRing} ${
                selected ? "bg-accent/[0.08] dark:bg-surface-muted" : "hover:bg-surface-muted"
              }`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <img
                  src={variant.image}
                  alt=""
                  className="size-8 shrink-0 rounded-[8px] object-cover"
                />
                <span className="truncate text-foreground">
                  <bdi dir="ltr">{variant.name}</bdi>
                </span>
              </span>
              <span className="tabular-nums text-foreground max-[699px]:hidden">
                {money(variant.price, model.props.currency, model.props.locale)}
              </span>
              <span className="flex items-center gap-3">
                <span className="tabular-nums text-foreground">{variant.available}</span>
              </span>
              <StockStatus
                state={variant.state}
                text={stockText(model, variant.state, variant.available)}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function ChannelsCard({ model }: { model: ProductModel }) {
  const { labels } = model;
  const live = Object.values(model.channels).filter(Boolean).length;
  return (
    <section aria-label={labels.salesChannels} className={`${cardClass} mt-5 px-4 pb-[6px] pt-4 min-[1080px]:mt-[33px]`}>
      <h2 className={sectionTitle}>
        {labels.salesChannels}{" "}
        <span className="font-normal text-muted">
          {fill(labels.ofCount, { count: live, total: model.channels0.length })}
        </span>
      </h2>
      <div className="mt-[14px]">
        {model.channels0.map((channel) => (
          <div
            key={channel.id}
            className="flex h-[50px] items-center gap-3 border-b border-border-subtle last:border-b-0"
          >
            <span className="grid w-5 shrink-0 place-items-center text-secondary">
              {channel.id === "online" ? (
                <Store className="size-4" strokeWidth={1.6} aria-hidden />
              ) : channel.id === "direct" ? (
                <Link className="size-4" strokeWidth={1.6} aria-hidden />
              ) : (
                <ChannelMark id={channel.id} size={16} />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm leading-[17px] text-foreground">
                <bdi dir="ltr">{channel.name}</bdi>
              </span>
              <span className="block truncate text-xs leading-[15px] text-muted">
                <bdi dir="ltr">
                  {channel.detail}
                </bdi>
              </span>
            </span>
            <Switch
              checked={Boolean(model.channels[channel.id])}
              label={`List on ${channel.name}`}
              onChange={(next) => {
                model.setChannels({ ...model.channels, [channel.id]: next });
                model.touch();
              }}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
