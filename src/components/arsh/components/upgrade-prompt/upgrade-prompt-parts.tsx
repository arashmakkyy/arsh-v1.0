import { useId, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { LoaderCircle } from "lucide-react";
import { pickTransition } from "../../lib/motion-tokens";

export type BillingInterval = "monthly" | "yearly";

export const accentBg =
  "bg-[light-dark(var(--accent),oklch(from_var(--accent)_max(l,0.6)_c_h))]";
export const accentText =
  "text-[light-dark(var(--accent),oklch(from_var(--accent)_max(l,0.72)_c_h))]";
export const mutedText =
  "text-[color-mix(in_oklab,var(--foreground)_68%,var(--background))]";

export const fmt = (n: number) => n.toLocaleString("en-US");

/** Price whose digits roll vertically between values, tabular so nothing shifts. */
export function RollingPrice({ currency, value }: { currency: string; value: number }) {
  const reduce = useReducedMotion();
  const digits = String(Math.round(value)).split("");
  return (
    <span dir="ltr" className="flex w-fit items-baseline gap-1.5 self-start [unicode-bidi:isolate]">
      <span aria-hidden="true" className="flex text-[15px] font-medium leading-6 tracking-[-0.015em] tabular-nums">
        <span>{currency}</span>
        {digits.map((d, i) => (
          <span key={`${digits.length}-${i}`} className="relative block h-6 w-[9.8px] overflow-hidden">
            <motion.span
              className="absolute inset-x-0 top-0 flex flex-col"
              initial={false}
              animate={{ y: -Number(d) * 24 }}
              transition={pickTransition(reduce, { type: "spring", stiffness: 420, damping: 34 })}
            >
              {Array.from({ length: 10 }, (_, n) => (
                <span key={n} className="block h-6 leading-6">{n}</span>
              ))}
            </motion.span>
          </span>
        ))}
      </span>
      <span className="sr-only">{`${currency}${fmt(value)}`}</span>
      <span className={`text-[13px] leading-5 ${mutedText}`}>/ month</span>
    </span>
  );
}

export function BillingToggle({
  value,
  saving,
  disabled,
  onChange,
}: {
  value: BillingInterval;
  saving: number;
  disabled?: boolean;
  onChange: (v: BillingInterval) => void;
}) {
  const reduce = useReducedMotion();
  const layoutId = useId();
  const options: { id: BillingInterval; label: string; badge?: string }[] = [
    { id: "monthly", label: "Monthly" },
    { id: "yearly", label: "Yearly", badge: saving > 0 ? `−${saving}%` : undefined },
  ];
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const forward = (e.key === "ArrowRight") !== rtl;
    onChange(forward ? "yearly" : "monthly");
    const buttons = e.currentTarget.querySelectorAll<HTMLButtonElement>("button");
    buttons[forward ? 1 : 0]?.focus();
  };
  return (
    <div
      role="radiogroup"
      aria-label="Billing interval"
      onKeyDown={onKey}
      className="shrink-0 rounded-[14px] border border-border bg-surface-muted"
    >
      <div className="flex gap-0.5 p-[3px]">
        {options.map((o) => {
          const active = value === o.id;
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              disabled={disabled}
              onClick={() => onChange(o.id)}
              className={`relative flex h-[30px] cursor-pointer items-center rounded-[10px] px-3 text-[13px] font-medium leading-5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-default [@media(max-width:360px)]:px-2.5 ${
                active ? accentText : `${mutedText} hover:text-foreground`
              }`}
            >
              {active ? (
                <motion.span
                  layoutId={layoutId}
                  transition={pickTransition(reduce, { type: "spring", stiffness: 500, damping: 40 })}
                  className="absolute inset-0 rounded-[10px] border border-border bg-surface"
                />
              ) : null}
              <span dir="ltr" className="relative flex items-center gap-1.5 [unicode-bidi:isolate]">
                {o.label}
                {o.badge ? <span dir="ltr" className="text-[12px] font-medium [unicode-bidi:isolate]">{o.badge}</span> : null}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function PromptButton({
  variant,
  busy,
  disabled,
  grow,
  onClick,
  children,
}: {
  variant: "primary" | "secondary";
  busy?: boolean;
  disabled?: boolean;
  grow?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const base =
    "flex h-[38px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[14px] border px-4 text-[13px] font-medium leading-[18.85px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-focus [@media(max-width:359px)]:w-full";
  const skin =
    variant === "primary"
      ? `${accentBg} border-transparent text-white hover:brightness-[0.92]`
      : disabled
        ? "cursor-default border-border-subtle bg-surface-muted text-muted"
        : "border-border-subtle bg-surface text-foreground hover:bg-surface-muted";
  return (
    <button
      type="button"
      aria-busy={busy || undefined}
      disabled={disabled}
      onClick={onClick}
      className={`${base} ${skin} ${grow ? "grow" : ""}`}
    >
      {busy ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : null}
      {children}
    </button>
  );
}

export interface UpgradePlan {
  name: string;
  price: { monthly: number; yearly: number };
  currency?: string;
  limit: number;
  features: { id: string; label: ReactNode }[];
  limits: { label: ReactNode; value: ReactNode }[];
}

export interface UpgradeSelection {
  plan: UpgradePlan;
  interval: BillingInterval;
  amount: number;
  currency: string;
}

export interface UpgradePromptProps {
  used?: number;
  limit?: number;
  unit?: string;
  resetsOn?: string;
  plan?: UpgradePlan;
  interval?: BillingInterval;
  defaultInterval?: BillingInterval;
  onIntervalChange?: (interval: BillingInterval) => void;
  onUpgrade?: (selection: UpgradeSelection, signal: AbortSignal) => Promise<void>;
  onUpgraded?: (selection: UpgradeSelection) => void;
  onDismiss?: () => void;
  onContinue?: () => void;
  title?: ReactNode;
  description?: ReactNode;
  className?: string;
}

export const DEFAULT_PLAN: UpgradePlan = {
  name: "Pro",
  price: { monthly: 20, yearly: 16 },
  limit: 2000,
  features: [
    { id: "credits", label: "2,000 AI credits a month" },
    { id: "queue", label: "Priority queue, no waiting" },
    { id: "support", label: "Priority support from the team" },
  ],
  limits: [
    { label: "AI credits", value: "2,000 a month" },
    { label: "Queue", value: "Priority" },
    { label: "Support", value: "Priority" },
  ],
};

export type Phase = "offer" | "processing" | "error" | "success" | "reminder";


export function Swap({
  swapKey,
  reduce,
  children,
}: {
  swapKey: string;
  reduce: boolean;
  children: ReactNode;
}) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        dir="auto"
        key={swapKey}
        className="inline-block align-top [unicode-bidi:isolate]"
        initial={{ opacity: 0, y: reduce ? 0 : 2 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, transition: { duration: 0.1 } }}
        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.span>
    </AnimatePresence>
  );
}
