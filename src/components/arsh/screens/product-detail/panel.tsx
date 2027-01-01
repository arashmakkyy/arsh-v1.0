import { Box, Check, ChevronDown, ChevronUp, Truck, X } from "lucide-react";
import { fill } from "./labels";
import { focusRing, inputClass, scrollArea, sectionTitle } from "./classes";
import { money, type ProductModel } from "./state";
import { Sparkline } from "./sparkline";
import { Stepper, Switch } from "./ui";
import { stockText } from "./variants";

export function VariantPanel({ model }: { model: ProductModel }) {
  const { labels, selected } = model;
  const index = model.variants.findIndex((v) => v.id === selected.id);
  const price = model.prices[selected.sizeId] ?? selected.price;
  const cost = model.cost[selected.sizeId] ?? 0;
  const profit = price - cost;
  const margin = price > 0 ? Math.round((profit / price) * 100) : 0;
  const daily = model.insights.dailyRevenue ?? [];
  const share =
    model.totalSold > 0 ? Math.round((selected.sold30 / model.totalSold) * 100) : 0;
  const spark = daily.map((v) => Math.round((v / 20220) * selected.sold30 * 30) / 10);

  const moneyField = (
    label: string,
    value: string,
    onChange: (raw: string) => void,
    placeholder?: string,
  ) => (
    <label className="min-w-0 flex-1">
      <span className="mb-1.5 block text-sm font-medium leading-[19px] text-foreground">
        {label}
      </span>
      <input
        value={value}
        placeholder={placeholder}
        inputMode="decimal"
        onChange={(e) => onChange(e.target.value)}
        className={`${inputClass} px-2.5`}
      />
    </label>
  );
  const parseMoney = (raw: string) => Number(raw.replace(/[^0-9.]/g, ""));

  return (
    <aside
      aria-label={selected.name}
      className={`${
        model.sheetOpen
          ? "fixed inset-y-2 end-2 z-50 flex w-[min(320px,calc(100vw-16px))] shadow-floating"
          : "hidden"
      } shrink-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface min-[1080px]:static min-[1080px]:z-auto min-[1080px]:flex min-[1080px]:w-[320px] min-[1080px]:shadow-resting`}
    >
      <div className="flex shrink-0 items-center gap-2.5 px-4 pb-3 pt-3.5">
        <img src={selected.image} alt="" className="size-8 shrink-0 rounded-[8px] object-cover" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium leading-[17px] text-foreground">
            <bdi dir="ltr">{selected.name}</bdi>
          </span>
          <span className="block truncate text-xs leading-[15px] text-muted">
            <bdi dir="ltr">{model.size.note ?? ""}</bdi>
          </span>
        </span>
        <span className="text-xs tabular-nums text-muted">
          <bdi dir="ltr">{fill(labels.ofVariants, { index: index + 1, total: model.variants.length })}</bdi>
        </span>
        <button
          type="button"
          aria-label={labels.previousVariant}
          disabled={index === 0}
          onClick={() => model.stepVariant(-1)}
          className={`grid size-8 place-items-center rounded-[13px] text-secondary hover:bg-surface-muted disabled:opacity-40 ${focusRing}`}
        >
          <ChevronUp className="size-4" strokeWidth={1.6} aria-hidden />
        </button>
        <button
          type="button"
          aria-label={labels.nextVariant}
          disabled={index === model.variants.length - 1}
          onClick={() => model.stepVariant(1)}
          className={`grid size-8 place-items-center rounded-[13px] text-secondary hover:bg-surface-muted disabled:opacity-40 ${focusRing}`}
        >
          <ChevronDown className="size-4" strokeWidth={1.6} aria-hidden />
        </button>
        <button
          type="button"
          aria-label={labels.hideVariant}
          onClick={() => { model.setSheetOpen(false); model.setPanelOpen(false); }}
          className={`grid size-8 place-items-center rounded-[13px] text-secondary hover:bg-surface-muted ${focusRing} min-[1080px]:hidden`}
        >
          <X className="size-4" strokeWidth={1.6} aria-hidden />
        </button>
      </div>

      <div className={`px-4 pb-5 ${scrollArea}`}>
        <div className="relative h-[180px] overflow-hidden rounded-[14px] bg-surface-muted">
          <img src={selected.image} alt="" className="size-full object-cover" />
          <span
            className={`absolute start-2.5 top-2.5 inline-flex items-center gap-1 rounded-full px-2 py-[3px] text-xs font-medium ${
              selected.state === "in"
                ? "bg-surface text-success shadow-resting"
                : selected.state === "out"
                  ? "bg-surface text-danger shadow-resting"
                  : "bg-surface text-warning shadow-resting"
            }`}
          >
            <Check className="size-3" strokeWidth={2} aria-hidden />
            {stockText(model, selected.state, selected.available)}
          </span>
        </div>

        <h3 className={`${sectionTitle} mt-5`}>{labels.pricing}</h3>
        <div className="mt-2.5 flex gap-2.5">
          {moneyField(labels.price, money(price, model.props.currency, model.props.locale), (raw) => {
            const n = parseMoney(raw);
            if (!Number.isNaN(n)) {
              model.setPrices({ ...model.prices, [selected.sizeId]: n });
              model.touch();
            }
          })}
          {moneyField(
            labels.compareAt,
            model.compareAt[selected.sizeId] != null
              ? money(model.compareAt[selected.sizeId]!, model.props.currency, model.props.locale)
              : "",
            (raw) => {
              const n = parseMoney(raw);
              model.setCompareAt({
                ...model.compareAt,
                [selected.sizeId]: raw.trim() === "" || Number.isNaN(n) ? null : n,
              });
              model.touch();
            },
            labels.none,
          )}
          {moneyField(labels.cost, money(cost, model.props.currency, model.props.locale), (raw) => {
            const n = parseMoney(raw);
            if (!Number.isNaN(n)) {
              model.setCost({ ...model.cost, [selected.sizeId]: n });
              model.touch();
            }
          })}
        </div>
        <p className="mt-2.5 flex gap-4 text-[12.5px] leading-[18px] text-muted">
          <span>
            {labels.profit}{" "}
            <span className="text-foreground">
              {money(profit, model.props.currency, model.props.locale)}
            </span>
          </span>
          <span>
            {labels.margin} <span className="text-foreground">{margin}%</span>
          </span>
        </p>

        <div className="mt-6 flex items-baseline justify-between">
          <h3 className={sectionTitle}>{labels.inventory}</h3>
          <span className="text-xs text-muted">
            {fill(labels.committed, { count: selected.committed })}
          </span>
        </div>
        {model.locations.map((location) => (
          <div key={location.id} className="mt-3.5">
            <p className="mb-1.5 text-xs font-medium leading-[17px] text-foreground">
              <bdi dir="ltr">{location.name}</bdi>
            </p>
            <Stepper
              value={model.stock[selected.id]?.[location.id] ?? 0}
              onChange={(units) => model.changeStock(selected.id, location.id, units)}
              decreaseLabel={fill(labels.decreaseStock, { location: location.name })}
              increaseLabel={fill(labels.increaseStock, { location: location.name })}
              label={location.name}
            />
          </div>
        ))}

        <div className="mt-5 flex flex-col gap-4">
          {[
            {
              icon: Box,
              title: labels.trackQuantity,
              hint: labels.trackQuantityHint,
              checked: model.trackQuantity,
              onChange: (next: boolean) => {
                model.setTrackQuantity(next);
                model.touch();
              },
            },
            {
              icon: Truck,
              title: labels.sellWhenOut,
              hint: labels.sellWhenOutHint,
              checked: model.sellWhenOut,
              onChange: (next: boolean) => {
                model.setSellWhenOut(next);
                model.touch();
              },
            },
          ].map((row) => (
            <div key={row.title} className="flex items-center gap-2.5">
              <row.icon className="size-4 shrink-0 text-secondary" strokeWidth={1.6} aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block text-sm leading-[17px] text-foreground">{row.title}</span>
                <span className="block truncate text-xs leading-[15px] text-muted">{row.hint}</span>
              </span>
              <Switch checked={row.checked} onChange={row.onChange} label={row.title} />
            </div>
          ))}
        </div>

        <h3 className={`${sectionTitle} mt-7`}>{labels.identifiers}</h3>
        <label className="mt-3 block">
          <span className="mb-1.5 block text-sm font-medium leading-[19px] text-foreground">
            {labels.sku}
          </span>
          <input
            value={selected.sku}
            onChange={(e) => {
              model.setSku({ ...model.sku, [selected.id]: e.target.value });
              model.touch();
            }}
            className={inputClass}
          />
        </label>
        <label className="mt-4 block">
          <span className="mb-1.5 block text-sm font-medium leading-[19px] text-foreground">
            {labels.barcode}
          </span>
          <input
            value={model.barcode[selected.id] ?? ""}
            onChange={(e) => {
              model.setBarcode({ ...model.barcode, [selected.id]: e.target.value });
              model.touch();
            }}
            className={inputClass}
          />
        </label>

        <div className="mt-4 flex items-baseline justify-between">
          <h3 className={sectionTitle}>{labels.sales30}</h3>
          <span className="text-xs text-muted">
            {fill(labels.soldCount, { count: selected.sold30 })}
          </span>
        </div>
        <Sparkline values={spark.length > 1 ? spark : [1, 2]} />
        <p className="mt-1.5 text-xs leading-[17px] text-muted">
          {fill(labels.shareOfUnits, { percent: share })}
        </p>
      </div>
    </aside>
  );
}
