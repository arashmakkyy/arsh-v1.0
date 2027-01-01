import { Link, Mail } from "lucide-react";
import { useState } from "react";
import { cardClass, sectionTitle } from "./classes";
import { fill } from "./labels";
import { ChannelMark, PersonOrb } from "./marks";
import { money, type ProductModel } from "./state";
import { Segmented } from "./ui";

const DAY_LABELS: Record<number, string> = {
  1: "Oct 14",
  8: "Oct 21",
  15: "Oct 28",
  22: "Nov 4",
  29: "Nov 11",
};

export function Analytics({ model }: { model: ProductModel }) {
  const { labels, insights } = model;
  const daily = insights.dailyRevenue ?? [];
  const [hover, setHover] = useState<number | null>(null);
  const revenue = daily.reduce((sum, v) => sum + v, 0);
  const orders = 94;
  const max = 1110;
  const stats: [string, string, string][] = [
    [labels.revenue, money(revenue, model.props.currency, model.props.locale), ""],
    [labels.orders, String(orders), fill(labels.units, { count: 102 })],
    [labels.conversion, "1.20%", fill(labels.storeAverage, { value: "0.71%" })],
    [
      labels.averageOrder,
      money(215, model.props.currency, model.props.locale),
      labels.includingMulti,
    ],
  ];
  const traffic = insights.traffic ?? [];
  const maxVisits = Math.max(...traffic.map((t) => t.visits), 1);

  return (
    <div className="mx-auto w-full max-w-[984px] px-4 pb-10 pt-5 min-[700px]:px-6 min-[1080px]:px-0 min-[1080px]:pt-[35px]">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          small
          label={labels.analytics}
          value={model.range}
          onChange={model.setRange}
          options={[
            { id: "7", label: labels.days7 },
            { id: "30", label: labels.days30 },
            { id: "90", label: labels.days90 },
          ]}
        />
        <span className="text-sm text-muted">
          <bdi dir="ltr">Oct 13 to Nov 11</bdi>
        </span>
      </div>

      <section
        aria-label={labels.analytics}
        className={`${cardClass} mt-4 grid grid-cols-2 overflow-hidden min-[700px]:grid-cols-4`}
      >
        {stats.map(([label, value, sub], i) => (
          <div
            key={label}
            className={`px-4 py-3.5 ${i < 3 ? "border-e border-border-subtle" : ""}`}
          >
            <p className="text-xs leading-[17px] text-secondary">{label}</p>
            <p className="mt-0.5 font-[family-name:var(--font-display)] text-xl font-medium leading-[26px] tracking-[-0.02em] tabular-nums text-foreground">
              {value}
            </p>
            {i === 0 ? (
              <p className="text-xs leading-[17px] text-muted">
                <span className="font-medium text-success">+31%</span> {labels.onPeriodBefore}
              </p>
            ) : (
              <p className="text-xs leading-[17px] text-muted">{sub}</p>
            )}
          </div>
        ))}
      </section>

      <section aria-label={labels.revenueByDay} className={`${cardClass} mt-4 px-4 pb-3 pt-4`}>
        <div className="flex items-center justify-between gap-3">
          <h2 className={sectionTitle}>{labels.revenueByDay}</h2>
          <Segmented
            small
            label={labels.revenueByDay}
            value={model.metric}
            onChange={model.setMetric}
            options={[
              { id: "revenue", label: labels.revenue },
              { id: "units", label: labels.unitsMetric },
              { id: "views", label: labels.viewsMetric },
            ]}
          />
        </div>
        <div className="relative mt-4 ps-12">
          <span className="absolute start-0 top-0 text-xs tabular-nums text-muted">
            {money(max, model.props.currency, model.props.locale)}
          </span>
          <span className="absolute start-0 top-1/2 -translate-y-1/2 text-xs tabular-nums text-muted">
            {money(555, model.props.currency, model.props.locale)}
          </span>
          <span className="absolute bottom-6 start-0 text-xs tabular-nums text-muted">$0</span>
          <div
            role="img"
            aria-label={`${labels.revenueByDay}: ${money(revenue, model.props.currency, model.props.locale)}`}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") setHover(Math.min(daily.length - 1, (hover ?? -1) + 1));
              if (e.key === "ArrowLeft") setHover(Math.max(0, (hover ?? daily.length) - 1));
            }}
            className="flex h-[190px] items-end gap-[5px] outline-none"
          >
            {daily.map((value, i) => {
              const scaled =
                model.metric === "revenue"
                  ? value
                  : model.metric === "units"
                    ? value / 180
                    : value * 4.2;
              const scaledMax = model.metric === "revenue" ? max : model.metric === "units" ? 6.2 : 4662;
              return (
                <button
                  key={i}
                  type="button"
                  aria-label={`${DAY_LABELS[i] ?? `Day ${i + 1}`}: ${money(value, model.props.currency, model.props.locale)}`}
                  onMouseEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  className="min-w-0 flex-1 rounded-t-[5px] bg-accent/80 transition-opacity"
                  style={{
                    height: `${Math.max(4, (scaled / scaledMax) * 100)}%`,
                    opacity: hover === null || hover === i ? 1 : 0.45,
                  }}
                />
              );
            })}
          </div>
          <div className="relative mt-2 h-4">
            {Object.entries(DAY_LABELS).map(([index, label]) => (
              <span
                key={label}
                className="absolute -translate-x-1/2 whitespace-nowrap text-xs tabular-nums text-muted rtl:translate-x-1/2"
                style={{ insetInlineStart: `${(Number(index) / (daily.length - 1)) * 100}%` }}
              >
                <bdi dir="ltr">{label}</bdi>
              </span>
            ))}
          </div>
          {hover !== null && daily[hover] !== undefined ? (
            <p aria-live="polite" className="sr-only">
              {money(daily[hover], model.props.currency, model.props.locale)}
            </p>
          ) : null}
        </div>
      </section>

      <div className="mt-4 grid gap-4 min-[900px]:grid-cols-2">
        <section aria-label={labels.trafficSources} className={`${cardClass} px-4 pb-2 pt-4`}>
          <div className="flex items-baseline justify-between">
            <h2 className={sectionTitle}>{labels.trafficSources}</h2>
            <span className="text-xs text-muted">{labels.visitsAndOrders}</span>
          </div>
          <div className="mt-2">
            {traffic.map((source) => (
              <div key={source.id} className="border-b border-border-subtle py-2.5 last:border-b-0">
                <div className="flex items-center gap-2.5 text-sm">
                  <span className="grid w-5 shrink-0 place-items-center text-secondary">
                    {source.id === "direct" ? (
                      <Link className="size-4" strokeWidth={1.6} aria-hidden />
                    ) : source.id === "newsletter" ? (
                      <Mail className="size-4" strokeWidth={1.6} aria-hidden />
                    ) : (
                      <ChannelMark id={source.id} size={16} />
                    )}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-foreground">
                    <bdi dir="ltr">{source.name}</bdi>
                  </span>
                  <span className="tabular-nums text-foreground">
                    {source.visits.toLocaleString(model.props.locale ?? "en-US")}
                  </span>
                  <span className="w-[70px] text-end text-xs tabular-nums text-muted">
                    {fill(labels.ordersCount, { count: source.orders })}
                  </span>
                </div>
                <div className="ms-[30px] mt-2 h-[3px] overflow-hidden rounded-full bg-surface-muted">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${(source.visits / maxVisits) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section aria-label={labels.recentOrders} className={`${cardClass} px-4 pb-2 pt-4`}>
          <div className="flex items-baseline justify-between">
            <h2 className={sectionTitle}>{labels.recentOrders}</h2>
            <span className="text-xs text-muted">{fill(labels.thisWeek, { count: 6 })}</span>
          </div>
          <div className="mt-1">
            {(insights.orders ?? []).map((order) => (
              <div
                key={order.id}
                className="flex min-h-[52px] items-center gap-3 border-b border-border-subtle py-2 last:border-b-0"
              >
                <PersonOrb hue={order.hue} size={26} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium leading-[17px] text-foreground">
                    <bdi dir="ltr">{order.customer}</bdi>
                  </span>
                  <span className="block truncate text-xs leading-[15px] text-muted">
                    <bdi dir="ltr">
                      {order.id}, {order.item}
                    </bdi>
                  </span>
                </span>
                <span className="shrink-0 text-end">
                  <span className="block text-sm tabular-nums leading-[17px] text-foreground">
                    {money(order.total, model.props.currency, model.props.locale)}
                  </span>
                  <span
                    className={`block text-xs leading-[15px] ${
                      order.refunded ? "font-medium text-danger" : "text-muted"
                    }`}
                  >
                    <bdi dir="ltr">{order.refunded ? labels.refunded : order.when}</bdi>
                  </span>
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
