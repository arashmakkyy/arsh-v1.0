import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MastercardLogo, VisaLogo } from "./brand-icons";
import type { CreditPaymentMethod, CreditTopupLabels } from "./types";

export function PaymentRow({
  method,
  labels,
  onChange,
}: {
  method: CreditPaymentMethod;
  labels: CreditTopupLabels;
  onChange: () => void;
}) {
  const reduced = useReducedMotion();
  return (
<div className="border-t border-border px-6 py-4 @max-[450px]:border-t-0 @max-[450px]:px-4">
  <div className="flex h-9 items-center justify-between gap-3">
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={method.id}
        initial={{ opacity: 0, y: 2 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, transition: { duration: 0.1 } }}
        transition={{ duration: reduced ? 0 : 0.16 }}
        className="flex items-center gap-3"
      >
        <span
          aria-hidden="true"
          className="flex h-[22px] w-[34px] shrink-0 items-center justify-center overflow-hidden rounded-[5px] border border-[color-mix(in_oklab,var(--foreground)_14%,transparent)] bg-[var(--control-thumb)]"
        >
          {method.brand === "visa" ? (
            <VisaLogo size={24} className="h-auto w-6" />
          ) : (
            <span className="block h-[15px] w-6 overflow-hidden">
              <MastercardLogo size={24} className="block h-auto w-6" />
            </span>
          )}
        </span>
        <span>
          <span dir="ltr" className="block text-[13px] leading-[18.2px] text-foreground">
            {method.brand === "visa" ? "Visa" : "Mastercard"} •••• {method.last4}
          </span>
          <span dir="ltr" className="block text-xs leading-[16.8px] text-muted">
            {labels.expires} {method.expires}
          </span>
        </span>
      </motion.div>
    </AnimatePresence>
    <button
      type="button"
      onClick={onChange}
      className="h-8 shrink-0 rounded-[13px] px-3 text-[13px] leading-[18.85px] font-medium text-secondary transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.97]"
    >
      {labels.change}
    </button>
  </div>
</div>
  );
}
