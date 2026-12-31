import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "./cn";
import { fill, formatMeter, money } from "./data";
import { ArrowRightGlyph } from "./glyphs";
import { motionTokens, pickTransition } from "./motion";
import { ACCENT_TEXT, GHOST_BUTTON, HEAD, MUTED, PRIMARY_BUTTON } from "./styles";
import type { BillingPeriod, Meter, Plan, UsageBillingLabels } from "./types";

export function UpgradeSheet({
  open,
  plan,
  upgrade,
  meters,
  period,
  payment,
  currency,
  labels,
  simulated,
  onClose,
  onPay,
}: {
  open: boolean;
  plan: Plan;
  upgrade: Plan;
  meters: Meter[];
  period: BillingPeriod;
  payment: { brand: string; last4: string; expires: string };
  currency: string;
  labels: UsageBillingLabels;
  simulated: boolean;
  onClose: () => void;
  onPay: () => Promise<void>;
}) {
  const reduced = useReducedMotion();
  const [paying, setPaying] = useState(false);
  const [declined, setDeclined] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const returnFocus = useRef<Element | null>(null);

  const remaining = period.days - period.today + 1;
  const upgradeCharge = (upgrade.price * remaining) / period.days;
  const unused = (plan.price * remaining) / period.days;
  const due = upgradeCharge - unused;

  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement;
    setDeclined(false);
    headingRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !paying) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      (returnFocus.current as HTMLElement | null)?.focus?.();
    };
  }, [open, onClose, paying]);

  const pay = async () => {
    setPaying(true);
    setDeclined(false);
    try {
      await onPay();
    } catch {
      setDeclined(true);
    } finally {
      setPaying(false);
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center bg-[color:color-mix(in_oklab,var(--background)_45%,transparent)] p-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.18 }}
          onClick={() => !paying && onClose()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="usage-billing-sheet-title"
            className="w-[440px] max-w-full rounded-[14px] border border-border bg-surface p-4 shadow-[0_16px_36px_-10px_oklch(0%_0_0/0.16),0_2px_6px_-2px_oklch(0%_0_0/0.05)]"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 8 }}
            transition={pickTransition(reduced, motionTokens.spring.gentle)}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key !== "Tab") return;
              const focusables = e.currentTarget.querySelectorAll<HTMLElement>(
                "button:not([disabled]), [href], input:not([disabled])",
              );
              if (!focusables.length) return;
              const first = focusables[0] as HTMLElement;
              const last = focusables[focusables.length - 1] as HTMLElement;
              if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
              } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
              }
            }}
          >
            <div className="flex h-8 items-center justify-between gap-3">
              <h3
                id="usage-billing-sheet-title"
                ref={headingRef}
                tabIndex={-1}
                className={cn(HEAD, "font-medium outline-none")}
              >
                {fill(labels.upgradeTitle, { plan: upgrade.name })}
              </h3>
              <button
                type="button"
                aria-label={labels.close}
                disabled={paying}
                onClick={onClose}
                className="grid size-8 cursor-pointer place-items-center rounded-[13px] text-secondary transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-default"
              >
                <svg viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden>
                  <path d="M6 6L18 18M18 6L6 18" />
                </svg>
              </button>
            </div>
            <table className="mt-3 w-full border-collapse text-[13px] leading-[18.85px]">
              <caption className="sr-only">{labels.limitsCaption}</caption>
              <tbody>
                {meters.map((meter, i) => (
                  <tr key={meter.id} className={i > 0 ? "border-t border-border-subtle" : ""}>
                    <th scope="row" className="py-1.5 pe-2 text-start font-normal text-secondary">
                      <bdi dir="ltr">{meter.name}</bdi>
                    </th>
                    <td className={cn("py-1.5 ps-2 text-end whitespace-nowrap", MUTED)}>
                      {formatMeter(meter, plan.limits[meter.id] ?? meter.limit)}
                    </td>
                    <td className="w-[22px] py-1.5 text-center">
                      <ArrowRightGlyph className={cn("mx-auto rtl:-scale-x-100", MUTED)} />
                    </td>
                    <td className={cn("py-1.5 ps-2 text-end font-medium whitespace-nowrap", ACCENT_TEXT)}>
                      {formatMeter(meter, upgrade.limits[meter.id] ?? meter.limit)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="mt-3 grid gap-1.5 border-t border-border pt-3 text-[13px] leading-[18.85px] text-secondary">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="font-medium">
                  <bdi dir="ltr">
                    {upgrade.name}, {remaining} days
                  </bdi>
                </dt>
                <dd>
                  <bdi dir="ltr">{money(currency, upgradeCharge)}</bdi>
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="font-medium">
                  {fill(labels.unusedTime, { plan: plan.name })}
                </dt>
                <dd>
                  <bdi dir="ltr">−{money(currency, unused)}</bdi>
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 font-medium text-foreground">
                <dt>{labels.dueToday}</dt>
                <dd>
                  <bdi dir="ltr">{money(currency, due)}</bdi>
                </dd>
              </div>
            </dl>
            <p className={cn("mt-2.5 text-xs leading-[17.4px]", MUTED)}>
              <bdi dir="ltr">
                {fill(labels.thenCharged, {
                  price: money(currency, upgrade.price),
                  brand: payment.brand,
                  last4: payment.last4,
                })}
              </bdi>
            </p>
            {declined ? (
              <p role="alert" className="mt-2.5 text-xs leading-[17.4px] text-danger">
                {labels.declined}
              </p>
            ) : null}
            <div className="mt-4 flex justify-end gap-1.5">
              <button type="button" disabled={paying} onClick={onClose} className={GHOST_BUTTON}>
                {labels.cancel}
              </button>
              <button type="button" disabled={paying} onClick={pay} className={PRIMARY_BUTTON}>
                {paying ? (
                  <span
                    className="size-3.5 animate-spin rounded-full border-[1.5px] border-white/40 border-t-white"
                    aria-hidden
                  />
                ) : null}
                {fill(labels.pay, { amount: money(currency, due) })}
              </button>
            </div>
            {simulated ? (
              <p className={cn("mt-2.5 text-end text-xs leading-[17.4px]", MUTED)}>
                {labels.previewOnly}
              </p>
            ) : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
