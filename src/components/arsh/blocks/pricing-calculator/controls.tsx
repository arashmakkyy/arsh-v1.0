import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Minus, Plus } from "lucide-react";
import { cn } from "./cn";
import { Counter } from "./counter";
import { STOPS, type Billing } from "./data";
import { motionTokens, pickTransition } from "./motion";
import { ACCENT_INK, FOCUS, SUCCESS_INK } from "./parts";

export const PANEL = "bg-[color:color-mix(in_oklab,var(--foreground)_3%,var(--surface))]";
const STEP_BTN = cn(
  "flex size-8 shrink-0 items-center justify-center rounded-[13px] border border-border-subtle bg-surface transition-colors duration-150 hover:bg-[color:color-mix(in_oklab,var(--foreground)_3%,var(--surface))] disabled:opacity-40",
  FOCUS,
);

interface ControlsProps {
  seatIndex: number;
  seats: number;
  billing: Billing;
  onSeatIndex: (index: number) => void;
  onBilling: (billing: Billing) => void;
}

export function Controls({ seatIndex, seats, billing, onSeatIndex, onBilling }: ControlsProps) {
  const reduced = useReducedMotion();
  const billingRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const pickBilling = (next: Billing, focus = false) => {
    onBilling(next);
    if (focus) billingRefs.current[next === "monthly" ? 0 : 1]?.focus();
  };
  return (
<div
  className={cn(
    "mt-4 flex items-center gap-8 rounded-[20px] px-6 py-4 @max-[560px]:flex-col @max-[560px]:items-stretch @max-[560px]:gap-3.5 @max-[560px]:px-4",
    PANEL,
  )}
>
  <div className="min-w-0 flex-1">
    <div className="flex h-8 items-center justify-between gap-3">
      <label htmlFor="pc-seats" className="font-medium text-secondary">
        Team size
      </label>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="One fewer seat step"
          disabled={seatIndex === 0}
          onClick={() => onSeatIndex(Math.max(0, seatIndex - 1))}
          className={STEP_BTN}
        >
          <Minus size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <span className="flex items-baseline gap-1.5" dir="ltr">
          <Counter text={String(seats)} className="text-sm leading-[20.3px] font-medium" />
          <span className="text-secondary">{seats === 1 ? "seat" : "seats"}</span>
        </span>
        <button
          type="button"
          aria-label="One more seat step"
          disabled={seatIndex === STOPS.length - 1}
          onClick={() => onSeatIndex(Math.min(STOPS.length - 1, seatIndex + 1))}
          className={STEP_BTN}
        >
          <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    </div>
    <div className="mt-3.5 flex h-[22px] items-center">
      <input
        id="pc-seats"
        type="range"
        min={0}
        max={STOPS.length - 1}
        step={1}
        value={seatIndex}
        aria-label="Team size"
        aria-valuetext={`${seats} ${seats === 1 ? "seat" : "seats"}`}
        onChange={(e) => onSeatIndex(Number(e.target.value))}
        style={{ "--pc-fill": `${(seatIndex / (STOPS.length - 1)) * 100}%` } as React.CSSProperties}
        className={cn(
          "h-[6px] w-full cursor-pointer appearance-none rounded-full",
          "bg-[linear-gradient(to_right,var(--accent)_var(--pc-fill),color-mix(in_oklab,var(--foreground)_12%,transparent)_var(--pc-fill))]",
          "rtl:bg-[linear-gradient(to_left,var(--accent)_var(--pc-fill),color-mix(in_oklab,var(--foreground)_12%,transparent)_var(--pc-fill))]",
          "[&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-border-subtle [&::-webkit-slider-thumb]:bg-surface [&::-webkit-slider-thumb]:shadow-[0_1px_3px_color-mix(in_oklab,var(--foreground)_25%,transparent)]",
          "[&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-border-subtle [&::-moz-range-thumb]:bg-surface",
          FOCUS,
        )}
      />
    </div>
  </div>

  <div
    role="radiogroup"
    aria-label="Billing period"
    className="flex shrink-0 rounded-full bg-[color:color-mix(in_oklab,var(--foreground)_6%,transparent)] p-[3px]"
    onKeyDown={(e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        pickBilling(billing === "monthly" ? "yearly" : "monthly", true);
      }
    }}
  >
    {(["monthly", "yearly"] as const).map((option, i) => {
      const active = billing === option;
      return (
        <button
          key={option}
          ref={(el) => {
            billingRefs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={active}
          tabIndex={active ? 0 : -1}
          onClick={() => pickBilling(option)}
          className={cn(
            "relative flex h-8 items-center gap-2 rounded-full px-3.5 font-medium whitespace-nowrap @max-[560px]:flex-1 @max-[560px]:justify-center",
            FOCUS,
            active ? ACCENT_INK : "text-secondary",
          )}
        >
          {active && (
            <motion.span
              layoutId="pc-billing-thumb"
              aria-hidden="true"
              transition={pickTransition(reduced, motionTokens.spring.responsive)}
              className="absolute inset-0 rounded-full bg-[color:color-mix(in_oklab,var(--accent)_10%,var(--surface))]"
            />
          )}
          <span className="relative">{option === "monthly" ? "Monthly" : "Yearly"}</span>
          {option === "yearly" && (
            <span className={cn("relative text-xs leading-[17.4px]", SUCCESS_INK)}>
              Save 20%
            </span>
          )}
        </button>
      );
    })}
  </div>
</div>
  );
}
