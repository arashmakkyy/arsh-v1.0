import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "./cn";
import { Counter } from "./counter";
import { money, planFeatures, planTotal, seatPrice, type Billing, type Plan } from "./data";
import { motionTokens, pickTransition } from "./motion";

export const ACCENT_INK =
  "text-[color:var(--accent)] dark:text-[color:color-mix(in_oklab,var(--accent)_65%,white)]";
export const SUCCESS_INK =
  "text-[oklch(from_var(--success)_calc(l*1.04)_calc(c*1.35)_calc(h-12))]";
export const FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--surface)]";

interface CardProps {
  plan: Plan;
  billing: Billing;
  seats: number;
  selected: boolean;
  recommended: boolean;
  onPick: (plan: Plan) => void;
  onUseMax: () => void;
}

export function PlanCard({
  plan,
  billing,
  seats,
  selected,
  recommended,
  onPick,
  onUseMax,
}: CardProps) {
  const reduced = useReducedMotion();
  const overLimit = plan.maxSeats !== undefined && seats > plan.maxSeats;
  const features = planFeatures(plan, billing, seats);
  const total = planTotal(plan, billing, seats);
  return (
    <li
      aria-labelledby={`pc-${plan.id}-name`}
      className="relative rounded-[20px] border border-border bg-surface p-5"
    >
      {selected && (
        <motion.span
          layoutId="pc-frame"
          aria-hidden="true"
          transition={pickTransition(reduced, motionTokens.spring.smooth)}
          className="pointer-events-none absolute inset-0 rounded-[20px] border border-[color:var(--accent)] dark:border-[color:color-mix(in_oklab,var(--accent)_65%,white)]"
        />
      )}
      <div className="flex h-[26px] items-center justify-between gap-3">
        <h3
          id={`pc-${plan.id}-name`}
          className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium"
        >
          <bdi>{plan.name}</bdi>
        </h3>
        {recommended && (
          <motion.span
            layoutId="pc-badge"
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
            className={cn(
              "rounded-full border border-[color:color-mix(in_oklab,var(--accent)_28%,var(--surface))] bg-[color:color-mix(in_oklab,var(--accent)_8%,var(--surface))] px-2 py-[2px] text-xs leading-4 font-medium",
              ACCENT_INK,
            )}
          >
            Recommended
          </motion.span>
        )}
      </div>

      <div className="mt-3 h-16">
        {overLimit ? (
          <div className="flex h-full items-center">
            <p className="font-medium">
              <bdi dir="ltr">Up to {plan.maxSeats} seats</bdi>
            </p>
          </div>
        ) : (
          <>
            <p className="flex items-end gap-2.5">
              <Counter
                text={money(seatPrice(plan, billing, seats))}
                className="font-[family-name:var(--font-display)] text-[24px] leading-[24px] font-medium tracking-[-0.03em]"
              />
              <span className="pb-[3px] text-xs leading-[15.6px] text-[color:color-mix(in_oklab,var(--foreground)_58%,var(--surface))]">
                <span className="block">per seat</span>
                <span className="block">per month</span>
              </span>
            </p>
            <p className="flex items-baseline gap-1.5 text-secondary">
              <Counter text={money(total)} className="font-medium text-foreground" />
              <bdi dir="ltr">
                {billing === "yearly"
                  ? `billed yearly for ${seats} seats`
                  : `a month for ${seats} seats`}
              </bdi>
            </p>
          </>
        )}
      </div>

      <button
        type="button"
        aria-pressed={overLimit ? undefined : selected}
        onClick={() => (overLimit ? onUseMax() : onPick(plan))}
        className={cn(
          "mt-3.5 flex h-[38px] w-full items-center justify-center gap-1.5 rounded-[14px] border border-border-subtle bg-surface font-medium transition-colors duration-150 hover:bg-[color:color-mix(in_oklab,var(--foreground)_3%,var(--surface))]",
          FOCUS,
          selected && !overLimit && ACCENT_INK,
        )}
      >
        {overLimit ? (
          <bdi dir="ltr">Use {plan.maxSeats} seats</bdi>
        ) : selected ? (
          <>
            <Check size={16} strokeWidth={1.5} aria-hidden="true" />
            Selected
          </>
        ) : (
          <bdi dir="ltr">Choose {plan.name}</bdi>
        )}
      </button>

      <motion.div
        initial={false}
        animate={{ height: selected && !overLimit ? "auto" : 0, opacity: selected ? 1 : 0 }}
        transition={pickTransition(reduced, motionTokens.spring.smooth)}
        className="overflow-hidden"
        aria-hidden={!selected || overLimit}
      >
        <ul
          aria-label={`${plan.name} features`}
          className="mt-4 border-t border-border-subtle pt-3"
        >
          <AnimatePresence initial={false}>
            {features.map((feature) => (
              <motion.li
                key={feature}
                initial={reduced ? false : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                transition={pickTransition(reduced, motionTokens.spring.smooth)}
                className="overflow-hidden"
              >
                <span
                  className={cn(
                    "flex items-start gap-2 py-1",
                    selected ? "text-foreground" : "text-secondary",
                  )}
                >
                  <Check
                    size={16}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className={cn("mt-[1px] shrink-0", SUCCESS_INK)}
                  />
                  <bdi dir="ltr">{feature}</bdi>
                </span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </motion.div>
    </li>
  );
}
