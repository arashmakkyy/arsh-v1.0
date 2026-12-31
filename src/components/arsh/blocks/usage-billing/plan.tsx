import { motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { dayLabel, fill, formatMeter, money } from "./data";
import { CheckGlyph } from "./glyphs";
import { motionTokens, pickTransition } from "./motion";
import { ACCENT_TEXT, HEAD, MUTED, PANEL, PRIMARY_BUTTON } from "./styles";
import type {
  BillingPeriod,
  Meter,
  Plan,
  UsageBillingLabels,
} from "./types";

function offerPerks(upgrade: Plan, meters: Meter[]): string[] {
  const limits = meters.slice(0, 3).map((meter) => {
    const name =
      meter.name[1] && meter.name[1] === meter.name[1].toUpperCase()
        ? meter.name
        : meter.name.charAt(0).toLowerCase() + meter.name.slice(1);
    const limit = upgrade.limits[meter.id] ?? meter.limit;
    const value =
      meter.unit === "minutes"
        ? limit.toLocaleString("en-US")
        : formatMeter(meter, limit);
    return `${value} ${name}`;
  });
  return [...limits, ...(upgrade.perks[0] ? [upgrade.perks[0]] : [])];
}

export function PlanPanel({
  plan,
  upgrade,
  meters,
  period,
  payment,
  currency,
  labels,
  upgraded,
  onOpenSheet,
}: {
  plan: Plan;
  upgrade: Plan | null;
  meters: Meter[];
  period: BillingPeriod;
  payment: { brand: string; last4: string; expires: string };
  currency: string;
  labels: UsageBillingLabels;
  upgraded: boolean;
  onOpenSheet: () => void;
}) {
  const reduced = useReducedMotion();
  const perks = upgraded || !upgrade ? plan.perks : offerPerks(upgrade, meters);
  return (
    <section aria-label={labels.plan} className={cn(PANEL, "flex min-w-0 flex-col gap-3.5 p-4 @max-[699px]:p-3.5")}>
      <div>
        <h3 className={cn(HEAD, "font-normal text-secondary")}>{labels.plan}</h3>
        <p className="mt-[2px] flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <motion.span
            key={plan.id}
            initial={reduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={pickTransition(reduced, motionTokens.spring.snappy)}
            className="text-[18px] leading-[21.6px] font-medium tracking-[-0.36px]"
          >
            {plan.name}
          </motion.span>
          <span className="text-[13px] leading-[15.6px] text-secondary">
            <bdi dir="ltr">
              {money(currency, plan.price, 0)} {labels.aMonth}
            </bdi>
          </span>
        </p>
        <p className={cn("mt-[5px] text-xs leading-[17.4px]", MUTED)}>
          <bdi dir="ltr">
            {labels.renews} {dayLabel(period, period.days)} · {payment.brand}{" "}
            {labels.ending} {payment.last4}
          </bdi>
        </p>
      </div>
      <div className="flex flex-col gap-2.5 border-t border-border-subtle pt-3.5">
        <p className="sr-only">
          {upgraded || !upgrade
            ? `Every limit is raised for the rest of ${dayLabel(period, 0).split(" ")[0]}.`
            : `${upgrade.name} gives you room on ${meters[0]?.name.toLowerCase()} and ${meters[1]?.name.toLowerCase()}`}
        </p>
        <ul className="grid gap-1.5">
          {perks.map((perk) => (
            <li key={perk} className="flex items-center gap-2 text-[13px] leading-[18.85px]">
              <CheckGlyph className={cn("shrink-0", ACCENT_TEXT)} />
              <bdi dir="ltr">{perk}</bdi>
            </li>
          ))}
        </ul>
        {!upgraded && upgrade ? (
          <button
            type="button"
            onClick={onOpenSheet}
            className={cn(PRIMARY_BUTTON, "mt-[9px] self-start @max-[699px]:h-11")}
          >
            {fill(labels.upgradeTo, { plan: upgrade.name })}
          </button>
        ) : null}
      </div>
    </section>
  );
}
