import { Counter } from "./counter";
import { formatMillions, formatMoney } from "./data";
import { SwapText, type Quote } from "./parts";
import { cn } from "./cn";
import type { UsagePricingLabels } from "./types";

interface BreakdownProps {
  quote: Quote;
  labels: UsagePricingLabels;
}

export function Breakdown({ quote, labels }: BreakdownProps) {
  const { plan } = quote;
  const over = Math.max(0, quote.millions - plan.includedMillions);
  const usageDetail =
    over > 0
      ? labels.overageUsage
          .replace("{used}", formatMillions(quote.millions))
          .replace("{over}", formatMillions(over))
          .replace("{rate}", `$${plan.overageRate}`)
      : labels.includedUsage
          .replace("{used}", formatMillions(quote.millions))
          .replace("{included}", formatMillions(plan.includedMillions));
  const rows: Array<{
    key: string;
    label: string;
    detail: string;
    value: string;
    total?: boolean;
  }> = [
    {
      key: "seats",
      label: labels.planSeats.replace("{plan}", plan.name),
      detail: `${quote.seats} × $${plan.seatRate}`,
      value: formatMoney(quote.seatCost),
    },
    {
      key: "usage",
      label: labels.apiRequests,
      detail: usageDetail,
      value: over > 0 ? formatMoney(quote.usageCost) : labels.included,
    },
  ];
  if (quote.yearly) {
    rows.push({
      key: "yearly",
      label: labels.yearlyBilling,
      detail: labels.yearlyOff
        .replace("{seats}", String(quote.seats))
        .replace("{off}", `$${plan.yearlyOff}`),
      value: `−${formatMoney(quote.yearlyDiscount)}`,
    });
  }
  rows.push({
    key: "total",
    label: labels.estimatedTotal,
    detail: labels.beforeTax,
    value: formatMoney(quote.total),
    total: true,
  });

  return (
    <section aria-labelledby="usage-pricing-breakdown" className="pb-1 pt-7 @min-[780px]:pt-9">
      <h3
        id="usage-pricing-breakdown"
        className="font-[family-name:var(--font-display)] text-[13px] font-medium leading-[14.3px] tracking-[-0.39px] text-foreground"
      >
        <bdi>{labels.breakdown}</bdi>
      </h3>
      <dl className="mt-2.5">
        {rows.map((row) => (
          <div
            key={row.key}
            className={cn(
              "flex items-center gap-4 border-t",
              row.total ? "border-border" : "border-border-subtle",
            )}
          >
            <dt className="grid min-w-0 flex-1 gap-[2px] py-3">
              <span
                className={cn(
                  "text-[13px] leading-[18.2px] tracking-[-0.15px] text-foreground",
                  row.total && "font-medium",
                )}
              >
                <SwapText text={row.label} />
              </span>
              <small className="text-xs leading-[16.8px] tracking-[-0.15px] text-muted">
                <bdi>{row.detail}</bdi>
              </small>
            </dt>
            <dd
              className={cn(
                "shrink-0 py-3 text-end tracking-[-0.15px] text-foreground",
                row.total
                  ? "text-[17px] font-medium leading-[23.8px]"
                  : "text-[13px] leading-[18.2px]",
              )}
            >
              {/[0-9]/.test(row.value) ? (
                <Counter text={row.value} />
              ) : (
                <SwapText text={row.value} />
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
