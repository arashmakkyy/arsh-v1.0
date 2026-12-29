import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import { Bidi, Btn, Rolling, SectionTitle } from "./parts";
import type { BillingOverviewLabels } from "./types";

interface Props {
  labels: BillingOverviewLabels;
  last4: string;
  expiry: string;
  editing: boolean;
  notice: string | null;
  onEdit: () => void;
  onCancel: () => void;
  onSave: (last4: string, expiry: string) => void;
}

function ChipMark() {
  return (
    <svg width="26" height="19" viewBox="0 0 26 19" fill="none" aria-hidden className="opacity-70">
      <rect x="0.5" y="0.5" width="25" height="18" rx="3" stroke="currentColor" />
      <path d="M0 6.5h26M0 12.5h26M8.5 0v19M17.5 0v19" stroke="currentColor" strokeWidth="0.7" />
    </svg>
  );
}

export function PaymentPanel(p: Props) {
  const reduced = useReducedMotion();
  const [number, setNumber] = useState("");
  const [exp, setExp] = useState("");
  const [cvc, setCvc] = useState("");
  const [errors, setErrors] = useState<{ number?: string; exp?: string; cvc?: string }>({});

  const save = () => {
    const digits = number.replace(/\D/g, "");
    const next: typeof errors = {};
    if (digits.length !== 16) next.number = "Enter all 16 digits";
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp)) next.exp = "Use MM/YY, like 08/29";
    if (!/^\d{3,4}$/.test(cvc)) next.cvc = "Enter 3 or 4 digits";
    setErrors(next);
    if (Object.keys(next).length) return;
    p.onSave(digits.slice(-4), exp);
    setNumber("");
    setExp("");
    setCvc("");
  };

  const field =
    "h-9 w-full rounded-[10px] border bg-surface px-3 text-[13px] text-foreground outline-none placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/30";

  return (
    <section
      className="min-w-0 border-s border-border px-5 py-4 @max-[780px]:border-s-0 @max-[780px]:px-4"
      aria-label={p.labels.paymentMethod}
    >
      <SectionTitle>{p.labels.paymentMethod}</SectionTitle>

      <div className="mt-[18px] flex items-start gap-4 @max-[780px]:hidden">
        <div className="flex h-[104px] w-[172px] shrink-0 flex-col justify-between rounded-[10px] bg-foreground p-3.5 text-background dark:bg-surface-raised dark:text-foreground dark:ring-1 dark:ring-border">
          <div className="flex items-start justify-between">
            <ChipMark />
            <span className="text-xs opacity-70">{p.labels.business}</span>
          </div>
          <div>
            <p className="text-xs opacity-70">
              <Bidi>Fieldnote Labs</Bidi>
            </p>
            <div className="mt-1 flex items-baseline justify-between text-xs font-medium tracking-[0.04em]">
              <span dir="ltr" className="[unicode-bidi:isolate]">
                •••• <Rolling value={p.last4} />
              </span>
              <Rolling value={p.expiry} />
            </div>
          </div>
        </div>
        <div className="min-w-0 pt-1">
          <p className="text-[13px] font-medium whitespace-nowrap">
            <Bidi>
              {p.labels.cardEnding} {p.last4}
            </Bidi>
          </p>
          <p className="mt-1 text-xs text-muted">
            <Bidi>
              {p.labels.expires} {p.expiry}
            </Bidi>
          </p>
          <Btn className="mt-2.5" onClick={p.onEdit} aria-expanded={p.editing} disabled={p.editing}>
            {p.labels.update}
          </Btn>
        </div>
      </div>

      {/* compact row when stacked (reference mobile hides the card art) */}
      <div className="mt-4 hidden flex-wrap items-center gap-x-3 gap-y-2 @max-[780px]:flex">
        <p className="text-[13px] font-medium">
          <Bidi>
            {p.labels.cardEnding} {p.last4}
          </Bidi>
        </p>
        <p className="text-xs text-muted">
          <Bidi>
            {p.labels.expires} {p.expiry}
          </Bidi>
        </p>
        <Btn onClick={p.onEdit} aria-expanded={p.editing} disabled={p.editing}>
          {p.labels.update}
        </Btn>
      </div>

      <AnimatePresence initial={false}>
        {p.editing && (
          <motion.form
            key="card-form"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={pickTransition(reduced, motionTokens.spring.gentle)}
            className="overflow-hidden"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <div className="pt-4">
              <label className="block text-[13px] font-medium" htmlFor="billing-card-number">
                {p.labels.cardNumber}
              </label>
              <input
                id="billing-card-number"
                autoFocus
                inputMode="numeric"
                autoComplete="cc-number"
                placeholder="1234 1234 1234 1234"
                value={number}
                aria-invalid={!!errors.number}
                onChange={(e) =>
                  setNumber(
                    e.target.value
                      .replace(/\D/g, "")
                      .slice(0, 16)
                      .replace(/(\d{4})(?=\d)/g, "$1 "),
                  )
                }
                className={cn(field, "mt-1.5", errors.number ? "border-danger" : "border-border")}
              />
              {errors.number && (
                <p className="mt-1 text-xs text-danger" role="alert">
                  <Bidi>{errors.number}</Bidi>
                </p>
              )}
              <div className="mt-3 grid grid-cols-2 gap-3 @max-[340px]:grid-cols-1">
                <div>
                  <label className="block text-[13px] font-medium" htmlFor="billing-card-expiry">
                    {p.labels.expiry}
                  </label>
                  <input
                    id="billing-card-expiry"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    placeholder="MM/YY"
                    value={exp}
                    aria-invalid={!!errors.exp}
                    onChange={(e) => {
                      const d = e.target.value.replace(/\D/g, "").slice(0, 4);
                      setExp(d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d);
                    }}
                    className={cn(field, "mt-1.5", errors.exp ? "border-danger" : "border-border")}
                  />
                  {errors.exp && (
                    <p className="mt-1 text-xs text-danger" role="alert">
                      <Bidi>{errors.exp}</Bidi>
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-[13px] font-medium" htmlFor="billing-card-cvc">
                    {p.labels.securityCode}
                  </label>
                  <input
                    id="billing-card-cvc"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    placeholder="123"
                    value={cvc}
                    aria-invalid={!!errors.cvc}
                    onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    className={cn(field, "mt-1.5", errors.cvc ? "border-danger" : "border-border")}
                  />
                  {errors.cvc && (
                    <p className="mt-1 text-xs text-danger" role="alert">
                      <Bidi>{errors.cvc}</Bidi>
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-3.5 flex justify-end gap-2">
                <Btn variant="ghost" onClick={p.onCancel}>
                  {p.labels.cancel}
                </Btn>
                <Btn variant="primary" type="submit">
                  {p.labels.saveCard}
                </Btn>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {!p.editing && p.notice && (
        <p className="mt-3.5 flex items-start gap-2 text-xs text-secondary" role="status">
          <Check className="mt-px size-3.5 shrink-0 text-success" aria-hidden />
          <Bidi>{p.notice}</Bidi>
        </p>
      )}
    </section>
  );
}
