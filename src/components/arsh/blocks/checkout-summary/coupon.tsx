import { useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { LoaderCircle, TicketPercent, X } from "lucide-react";
import { motionTokens, pickTransition } from "./motion";
import type { CheckoutCouponResult, CheckoutSummaryLabels } from "./types";

export interface AppliedCoupon {
  code: string;
  label?: string;
  amount: number;
}

export function CouponField({
  placeholder,
  onApply,
  applied,
  onApplied,
  onRemove,
  labels,
  disabled,
}: {
  placeholder?: string;
  onApply: (code: string) => Promise<CheckoutCouponResult>;
  applied: AppliedCoupon | null;
  onApplied: (coupon: AppliedCoupon) => void;
  onRemove: () => void;
  labels: CheckoutSummaryLabels;
  disabled?: boolean;
}) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const reduced = useReducedMotion();

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = code.trim();
    if (!trimmed || busy) return;
    setBusy(true);
    setError(null);
    try {
      const result = await onApply(trimmed);
      if (result.ok) {
        onApplied({ code: result.code, label: result.label, amount: result.amount });
        setCode("");
      } else {
        setError(result.message);
        if (!reduced) setShake((s) => s + 1);
      }
    } catch {
      setError(labels.tryAgain);
      if (!reduced) setShake((s) => s + 1);
    } finally {
      setBusy(false);
    }
  }

  function remove() {
    onRemove();
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  const swap = pickTransition(reduced, {
    duration: motionTokens.duration.standard,
    ease: motionTokens.ease.enter,
  });

  return (
    <div>
      <AnimatePresence mode="wait" initial={false}>
        {applied ? (
          <motion.div
            key="chip"
            initial={{ opacity: 0, scale: reduced ? 1 : 0.98, filter: reduced ? "none" : "blur(3px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: reduced ? 1 : 0.98, filter: reduced ? "none" : "blur(3px)" }}
            transition={swap}
            className="flex h-[38px] items-center rounded-[14px] bg-[color-mix(in_oklab,var(--accent)_8%,var(--surface))] ps-[15px] pe-[3px]"
          >
            <TicketPercent size={16} className="shrink-0 text-accent dark:text-[oklch(from_var(--accent)_max(l,min(calc(l+0.08),0.63))_c_h)]" aria-hidden="true" />
            <span dir="ltr" className="ms-2 text-[13px] font-medium text-accent [unicode-bidi:isolate] dark:text-[oklch(from_var(--accent)_max(l,min(calc(l+0.08),0.63))_c_h)]">
              {applied.code}
            </span>
            <span className="ms-2 text-[13px] text-secondary">{labels.applied}</span>
            <button
              type="button"
              onClick={remove}
              aria-label={`${labels.removeCode} ${applied.code}`}
              className="ms-auto flex size-8 shrink-0 items-center justify-center rounded-[13px] bg-[color-mix(in_oklab,var(--foreground)_4%,transparent)] text-foreground transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_9%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.97]"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0, scale: reduced ? 1 : 0.98, filter: reduced ? "none" : "blur(3px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: reduced ? 1 : 0.98, filter: reduced ? "none" : "blur(3px)" }}
            transition={swap}
          >
            <motion.form
              key={shake}
              onSubmit={submit}
              animate={shake && !reduced ? { x: [0, -6, 5, -3, 2, 0] } : { x: 0 }}
              transition={{ duration: 0.36, ease: "easeInOut" }}
              className={`flex h-[38px] items-center gap-1 rounded-[14px] border bg-surface py-[2px] ps-3 pe-[2px] transition-colors focus-within:border-accent ${
                error
                  ? "border-danger"
                  : "border-[color-mix(in_oklab,var(--foreground)_14%,transparent)]"
              }`}
            >
              <label htmlFor={errorId + "-input"} className="sr-only">
                {labels.promoCode}
              </label>
              <input
                ref={inputRef}
                id={errorId + "-input"}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={placeholder}
                disabled={disabled || busy}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent text-[13px] tracking-[0.02em] text-foreground outline-none placeholder:text-muted"
              />
              <button
                type="submit"
                disabled={disabled || busy}
                aria-label={busy ? labels.processing : undefined}
                className="flex h-8 min-w-[61px] shrink-0 items-center justify-center rounded-[11px] border border-border-subtle bg-surface px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.97] disabled:opacity-70"
              >
                {busy ? (
                  <LoaderCircle size={16} className="animate-spin text-secondary" aria-hidden="true" />
                ) : (
                  labels.apply
                )}
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence initial={false}>
        {error && !applied ? (
          <motion.p
            key="error"
            id={errorId}
            role="alert"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={swap}
            className="overflow-hidden text-[13px] leading-[18.85px] text-danger"
          >
            <span className="block pt-2">{error}</span>
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
