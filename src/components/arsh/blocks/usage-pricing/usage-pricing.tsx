import { useMemo, useState } from "react";
import { Segmented, StopSlider } from "./controls";
import { PLANS, REQUEST_STOPS, SEAT_STOPS, formatMillions, formatMoney, planIndexFor } from "./data";
import { Breakdown } from "./breakdown";
import { PlanCard, type Quote } from "./parts";
import { Counter } from "./counter";
import { cn } from "./cn";
import type { UsagePricingLabels, UsagePricingProps } from "./types";

const DEFAULT_LABELS: UsagePricingLabels = {
  title: "Estimate your bill",
  subtitle: "Choose seats and monthly API requests to compare plans.",
  seats: "Seats",
  requests: "API requests per month",
  monthly: "Monthly",
  yearly: "Yearly",
  savePerYear: "Save {amount} a year",
  perMonth: "per month",
  billedMonthly: "Billed monthly, usage included",
  billedYearly: "{amount} a year for seats, usage monthly",
  breakdown: "Breakdown",
  planSeats: "{plan} seats",
  apiRequests: "API requests",
  includedUsage: "{used} of {included} included",
  overageUsage: "{used} used, {over} over at {rate} per million",
  included: "Included",
  yearlyBilling: "Yearly billing",
  yearlyOff: "{seats} × {off} off each seat",
  estimatedTotal: "Estimated total",
  beforeTax: "Per month, before tax",
  startWith: "Start with {plan}",
  trialStarted: "Trial started",
  demoNote: "Demo only · 14 days free",
  demoTrial: "Demo trial ·",
  undo: "Undo",
  billingPeriod: "Billing period",
};

function reasonFor(planIndex: number, seats: number, millions: number): string {
  if (planIndex === 0) return "Covers up to 5 seats and 2M requests a month";
  const prev = PLANS[planIndex - 1]!;
  const seatPart = seats > prev.maxSeats ? `${prev.maxSeats} seats` : null;
  const requestPart =
    millions > prev.maxMillions ? `${formatMillions(prev.maxMillions)} requests` : null;
  if (seatPart && requestPart) return `Recommended above ${seatPart} and ${requestPart}`;
  if (seatPart) return `Recommended above ${seatPart}`;
  return `Recommended above ${requestPart} a month`;
}

/**
 * Usage pricing calculator: seat and traffic stop-sliders plus a monthly /
 * yearly toggle recommend a plan, show its features, and break down the
 * estimated monthly cost. Plan rates, limits, and features are sample data
 * in `data.ts` — replace them with your own pricing table.
 */
export function UsagePricing({ labels: labelOverrides, onStartTrial, className }: UsagePricingProps) {
  const labels = useMemo(
    () => ({ ...DEFAULT_LABELS, ...labelOverrides }),
    [labelOverrides],
  );
  const [seatIndex, setSeatIndex] = useState(10);
  const [requestIndex, setRequestIndex] = useState(16);
  const [yearly, setYearly] = useState(false);
  const [trialStarted, setTrialStarted] = useState(false);

  const seats = SEAT_STOPS[seatIndex]!;
  const millions = REQUEST_STOPS[requestIndex]!;
  const planIndex = planIndexFor(seats, millions);
  const plan = PLANS[planIndex]!;
  const seatCost = seats * plan.seatRate;
  const usageCost = Math.max(0, millions - plan.includedMillions) * plan.overageRate;
  const yearlyDiscount = yearly ? seats * plan.yearlyOff : 0;
  const quote: Quote = {
    plan,
    planIndex,
    seats,
    millions,
    yearly,
    seatCost,
    usageCost,
    yearlyDiscount,
    total: seatCost + usageCost - yearlyDiscount,
    reason: reasonFor(planIndex, seats, millions),
  };
  const saving = seats * plan.yearlyOff * 12;
  const [saveBefore, saveAfter] = labels.savePerYear.split("{amount}");

  return (
    <section className={cn("@container w-full max-w-[1060px] overflow-clip text-foreground", className)}>
      <div className="grid @min-[780px]:grid-cols-[minmax(0,1fr)_392px] @min-[780px]:gap-x-10">
        <header className="pt-2 @min-[780px]:col-start-1">
          <h2 className="font-[family-name:var(--font-display)] text-[22px] font-medium leading-[24.2px] tracking-[-0.66px]">
            <bdi>{labels.title}</bdi>
          </h2>
          <p className="mt-2.5 max-w-[352px] text-[13px] leading-[18.2px] tracking-[-0.15px] text-secondary">
            <bdi>{labels.subtitle}</bdi>
          </p>
        </header>

        <div className="grid gap-7 pt-7 @min-[780px]:col-start-1 @min-[780px]:pt-8">
          <StopSlider
            label={labels.seats}
            readout={String(seats)}
            index={seatIndex}
            stops={SEAT_STOPS.length}
            marks={[
              { index: 5, label: "Growth" },
              { index: 16, label: "Scale" },
            ]}
            onChange={setSeatIndex}
          />
          <StopSlider
            label={labels.requests}
            readout={formatMillions(millions)}
            index={requestIndex}
            stops={REQUEST_STOPS.length}
            marks={[
              { index: 8, label: "Growth" },
              { index: 19, label: "Scale" },
            ]}
            onChange={setRequestIndex}
          />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <Segmented
              label={labels.billingPeriod}
              value={yearly ? "yearly" : "monthly"}
              onChange={(value) => setYearly(value === "yearly")}
              options={[
                { value: "monthly", label: labels.monthly },
                { value: "yearly", label: labels.yearly },
              ]}
            />
            <p className="flex items-baseline text-[13px] leading-[18.2px] tracking-[-0.15px] text-muted"><bdi dir="ltr" className="inline-flex items-baseline">
              <span className="whitespace-pre">{saveBefore}</span>
              <Counter text={formatMoney(saving)} />
              <span className="whitespace-pre">{saveAfter}</span></bdi>
            </p>
          </div>
        </div>

        <div className="@min-[780px]:col-start-2 @min-[780px]:row-span-3 @min-[780px]:row-start-1">
          <PlanCard
            quote={quote}
            labels={labels}
            trialStarted={trialStarted}
            onStartTrial={() => {
              setTrialStarted(true);
              onStartTrial?.(plan.name);
            }}
            onUndoTrial={() => setTrialStarted(false)}
          />
        </div>

        <div className="@min-[780px]:col-start-1">
          <Breakdown quote={quote} labels={labels} />
        </div>
      </div>
    </section>
  );
}

export default UsagePricing;
