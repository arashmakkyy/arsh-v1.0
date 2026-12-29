import { useEffect, useId, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Info } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { motionTokens, pickTransition } from "./motion";
import { CouponField, type AppliedCoupon } from "./coupon";
import { RollingTotal } from "./counter";
import { PayButton, type PayState } from "./pay-button";
import { defaultLabels, formatAmount, sampleProps } from "./data";
import type { CheckoutSummaryLine, CheckoutSummaryProps } from "./types";



export function CheckoutSummary(props: CheckoutSummaryProps) {
  const sample = !props.item;
  const item = props.item ?? sampleProps.item;
  const adjustments = props.adjustments ?? (sample ? sampleProps.adjustments : []);
  const coupon = props.coupon ?? (sample ? sampleProps.coupon : undefined);
  const tax = props.tax ?? (sample ? sampleProps.tax : undefined);
  const currency = props.currency ?? "$";
  const title = props.title ?? "Order summary";
  const secureNote = props.secureNote ?? (sample ? sampleProps.secureNote : "Encrypted payment");
  const successLabel = props.successLabel ?? "Paid";
  const labels = { ...defaultLabels, ...props.labels };
  const [applied, setApplied] = useState<AppliedCoupon | null>(null);
  const [payState, setPayState] = useState<PayState>("idle");
  const [payError, setPayError] = useState<string | null>(null);
  const headingId = useId();
  const reduced = useReducedMotion();

  useEffect(() => {
    const reset = () => setPayState((s) => (s === "processing" ? "idle" : s));
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const lines: CheckoutSummaryLine[] = useMemo(() => {
    const all = [...adjustments];
    if (applied) {
      all.push({
        id: "coupon",
        label: applied.label ?? applied.code,
        amount: -Math.abs(applied.amount),
      });
    }
    return all;
  }, [adjustments, applied]);

  const discounted = Math.max(
    0,
    item.price + lines.reduce((sum, line) => sum + line.amount, 0),
  );
  const taxAmount =
    tax?.rate != null ? Math.round(discounted * tax.rate * 100) / 100 : null;
  const total = discounted + (taxAmount ?? 0);
  const decimals = [item.price, total, ...lines.map((l) => l.amount)].some(
    (n) => !Number.isInteger(n),
  )
    ? 2
    : 0;
  const fmt = (n: number) => formatAmount(n, currency, decimals);
  const totalText = fmt(total);
  const payText =
    payState === "processing"
      ? labels.processing
      : payState === "paid"
        ? successLabel
        : payState === "error"
          ? labels.tryAgain
          : (props.payLabel ?? ((t: string) => `Pay ${t}`))(totalText);

  async function pay() {
    if (props.disabled || payState === "processing" || payState === "paid") return;
    if (props.form) {
      setPayState("processing");
      return;
    }
    const handler = props.onPay ?? (sample ? sampleProps.onPay : undefined);
    if (!handler) return;
    setPayState("processing");
    setPayError(null);
    try {
      await handler();
      setPayState("paid");
    } catch (err) {
      setPayState("error");
      setPayError(err instanceof Error ? err.message : labels.tryAgain);
    }
  }

  const lineTransition = pickTransition(reduced, motionTokens.spring.smooth);
  const payButton = (
    <PayButton
      state={payState}
      text={payText}
      disabled={props.disabled}
      submit={!!props.form}
      onClick={props.form ? undefined : pay}
    />
  );

  return (
    <section aria-labelledby={headingId} className={twMerge("@container w-full max-w-[440px]", props.className)}>
      <div className="flex flex-col gap-4 rounded-[24px] border border-border bg-surface p-[clamp(19.5px,5.45cqw,28px)] text-[13px] leading-[18.85px] text-foreground @max-[400px]:rounded-none @max-[400px]:border-0 @max-[400px]:bg-transparent">
        <h3 id={headingId} className="text-[15px] leading-[16.5px] font-medium tracking-[-0.03em]">
          {title}
        </h3>
        <div className="flex gap-3">
          {item.media ? (
            <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-surface-muted">
              {item.media}
            </div>
          ) : null}
          <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
            <span className="truncate font-medium">{item.name}</span>
            {item.description ? (
              <span className="text-xs leading-[17.4px] text-muted">{item.description}</span>
            ) : null}
          </div>
          <div className="shrink-0 text-end">
            <span dir="ltr" className="block [unicode-bidi:isolate]">
              {fmt(item.price)}
            </span>
            {item.period ? (
              <span className="block text-xs leading-[17.4px] text-muted">{item.period}</span>
            ) : null}
          </div>
        </div>
        {coupon ? (
          <CouponField
            placeholder={coupon.placeholder}
            onApply={coupon.onApply}
            applied={applied}
            onApplied={setApplied}
            onRemove={() => setApplied(null)}
            labels={labels}
            disabled={props.disabled || payState === "paid"}
          />
        ) : null}
        <dl className="border-t border-border-subtle pt-4">
          <div className="flex items-baseline justify-between gap-3 py-[5px]">
            <dt className="font-medium text-secondary">{labels.subtotal}</dt>
            <dd dir="ltr" className="tabular-nums [unicode-bidi:isolate]">
              {fmt(item.price)}
            </dd>
          </div>
          <AnimatePresence initial={false}>
            {lines.map((line) => (
              <motion.div
                key={line.id}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={lineTransition}
                className="overflow-hidden"
              >
                <div className="flex items-baseline justify-between gap-3 py-[5px]">
                  <dt className="font-medium text-secondary">
                    {line.label}
                    {line.note ? (
                      <span className="block text-xs leading-[17.4px] font-normal text-muted">
                        {line.note}
                      </span>
                    ) : null}
                  </dt>
                  <dd
                    dir="ltr"
                    className={twMerge(
                      "shrink-0 tabular-nums [unicode-bidi:isolate]",
                      line.amount < 0 && "text-success",
                    )}
                  >
                    {fmt(line.amount)}
                  </dd>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {tax ? (
            <div className="flex items-baseline justify-between gap-3 py-[5px]">
              <dt className="font-medium text-secondary">{tax.label}</dt>
              <dd dir="ltr" className="shrink-0 tabular-nums [unicode-bidi:isolate]">
                {taxAmount != null ? fmt(taxAmount) : (tax.note ?? "Calculated at checkout")}
              </dd>
            </div>
          ) : null}
          <div className="mt-2 flex items-center justify-between gap-3 border-t border-border-subtle pt-[14px] pb-[5px]">
            <dt className="font-medium">{labels.total}</dt>
            <dd>
              <RollingTotal value={total} currency={currency} decimals={decimals} formatted={totalText} />
            </dd>
          </div>
        </dl>
        <div className="flex flex-col gap-2">
          {props.form ? (
            <form action={props.form.action} method="post" onSubmit={() => setPayState("processing")}>
              {Object.entries(props.form.fields ?? {}).map(([name, value]) => (
                <input key={name} type="hidden" name={name} value={value} />
              ))}
              {payButton}
            </form>
          ) : (
            payButton
          )}
          {payError ? (
            <p role="alert" className="text-center text-[13px] text-danger">
              {payError}
            </p>
          ) : null}
          {secureNote ? (
            <p className="flex items-center justify-center gap-1.5 text-xs leading-[17.4px] text-muted">
              <Info size={14} aria-hidden="true" />
              <span>{secureNote}</span>
            </p>
          ) : null}
          {props.footnote ? (
            <div className="text-center text-xs leading-[17.4px] text-muted">{props.footnote}</div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export default CheckoutSummary;
