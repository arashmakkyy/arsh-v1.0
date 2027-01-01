import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "./cn";
import { Counter } from "./counter";
import { PLANS, formatMoney, type Plan } from "./data";
import { motionTokens, pickTransition } from "./motion";
import type { UsagePricingLabels } from "./types";

/** Cross-fading text swap for plan name, reason, and billing copy. */
export function SwapText({ text, className }: { text: string; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <span className={cn("relative inline-grid", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          initial={reduced ? false : { opacity: 0, filter: "blur(4px)" }}
          animate={{ opacity: 1, filter: "blur(0px)" }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, filter: "blur(4px)" }}
          transition={pickTransition(reduced, { duration: motionTokens.duration.standard, ease: motionTokens.ease.enter })}
        >
          <bdi>{text}</bdi>
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export interface Quote {
  plan: Plan;
  planIndex: number;
  seats: number;
  millions: number;
  yearly: boolean;
  seatCost: number;
  usageCost: number;
  yearlyDiscount: number;
  total: number;
  reason: string;
}

interface PlanCardProps {
  quote: Quote;
  labels: UsagePricingLabels;
  trialStarted: boolean;
  onStartTrial: () => void;
  onUndoTrial: () => void;
}

export function PlanCard({ quote, labels, trialStarted, onStartTrial, onUndoTrial }: PlanCardProps) {
  const reduced = useReducedMotion();
  const { plan } = quote;
  const billed = quote.yearly
    ? labels.billedYearly.replace("{amount}", formatMoney((quote.seatCost - quote.yearlyDiscount) * 12))
    : labels.billedMonthly;
  return (
    <aside
      aria-labelledby="usage-pricing-plan-name"
      className="mt-7 px-5 pb-[18px] pt-[22px] @min-[780px]:mt-0 @min-[780px]:rounded-[20px] @min-[780px]:border @min-[780px]:border-border @min-[780px]:bg-surface @min-[780px]:px-[26px] @min-[780px]:pb-[22px] @min-[780px]:pt-[26px]"
    >
      <div aria-hidden="true" className="grid grid-cols-3 gap-1">
        {PLANS.map((step, i) => (
          <span key={step.name} className="grid gap-2 text-xs leading-[16.8px]">
            <span className="h-1 overflow-hidden rounded-full bg-foreground/10">
              <motion.span
                className="block h-full rounded-full bg-accent"
                initial={false}
                animate={{ width: i <= quote.planIndex ? "100%" : "0%" }}
                transition={pickTransition(reduced, motionTokens.spring.smooth)}
              />
            </span>
            <span className={i === quote.planIndex ? "text-foreground" : "text-muted"}>
              <bdi>{step.name}</bdi>
            </span>
          </span>
        ))}
      </div>

      <div className="mt-[30px]">
        <h3
          id="usage-pricing-plan-name"
          className="font-[family-name:var(--font-display)] text-[28px] font-medium leading-[30.8px] tracking-[-0.84px] text-foreground"
        >
          <SwapText text={plan.name} />
        </h3>
        <p className="mt-1.5 text-[13px] leading-[18.2px] tracking-[-0.15px] text-secondary">
          <SwapText text={quote.reason} />
        </p>
      </div>

      <div className="mt-[26px] flex items-baseline gap-2">
        <Counter
          text={formatMoney(quote.total)}
          className="font-[family-name:var(--font-display)] text-[34px] font-medium leading-[34px] tracking-[-1.02px] text-foreground"
        />
        <span className="text-[13px] leading-[18.2px] tracking-[-0.15px] text-muted">
          <bdi>{labels.perMonth}</bdi>
        </span>
      </div>
      <p className="mt-2.5 text-xs leading-[16.8px] tracking-[-0.15px] text-muted">
        <SwapText text={billed} />
      </p>

      <div className="mt-[22px] border-t border-border">
        <ul aria-label={`Included in ${plan.name}`} className="pt-2.5">
          <AnimatePresence initial={false}>
            {plan.features.map((feature) => (
              <motion.li
                key={feature.label}
                layout={!reduced}
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={pickTransition(reduced, { duration: motionTokens.duration.standard, ease: motionTokens.ease.enter })}
                className={cn(
                  "flex h-9 items-center gap-2.5 text-[13px] leading-[18.2px] tracking-[-0.15px]",
                  feature.fresh ? "text-foreground" : "text-secondary",
                )}
              >
                <Check size={16} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
                <span className="min-w-0 flex-1">
                  <bdi>{feature.label}</bdi>
                </span>
                {feature.value && (
                  <span className="shrink-0 text-muted">
                    <bdi>{feature.value}</bdi>
                  </span>
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>

      <div className="mt-[17px] grid gap-2.5">
        <button
          type="button"
          onClick={onStartTrial}
          disabled={trialStarted}
          className="flex h-10 w-full items-center justify-center rounded-[14px] border border-foreground bg-foreground px-4 text-[13px] font-medium leading-[18.2px] tracking-[-0.15px] text-background outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] disabled:cursor-default"
        >
          <SwapText text={trialStarted ? labels.trialStarted : labels.startWith.replace("{plan}", plan.name)} />
        </button>
        <p className="text-center text-xs leading-[16.8px] tracking-[-0.15px] text-muted">
          {trialStarted ? (
            <>
              <bdi>{labels.demoTrial}</bdi>{" "}
              <button
                type="button"
                onClick={onUndoTrial}
                className="font-medium text-secondary underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
              >
                <bdi>{labels.undo}</bdi>
              </button>
            </>
          ) : (
            <bdi>{labels.demoNote}</bdi>
          )}
        </p>
      </div>
      <p aria-live="polite" className="sr-only">
        {plan.name}. {quote.reason}.
      </p>
    </aside>
  );
}

