import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Info, LoaderCircle, RotateCw, TriangleAlert } from "lucide-react";
import { cn } from "./cn";
import { PaymentRow } from "./payment";
import { ACCENT_BG, BalanceSection } from "./balance";
import { AddCreditsHeader, AmountSlider, PackPicker } from "./controls";
import { AutoTopup } from "./auto-topup";
import { RollingNumber, formatCredits, formatMoney } from "./rolling";
import {
  DEFAULT_LABELS,
  DEFAULT_PRICING,
  SAMPLE_PAYMENT_METHODS,
  SAMPLE_USAGE,
  quoteCredits,
} from "./types";
import type { CreditOrder, CreditTopupProps } from "./types";

type Phase = "idle" | "processing" | "done" | "error";

export function CreditTopup(props: CreditTopupProps) {
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const pricing = props.pricing ?? DEFAULT_PRICING;
  const usage = props.usage ?? SAMPLE_USAGE;
  const packs = props.packs ?? [1000, 5000, 20000];
  const range = props.range ?? { min: 500, max: 30000, step: 500 };
  const methods = props.paymentMethods ?? SAMPLE_PAYMENT_METHODS;
  const thresholds = props.thresholds ?? [500, 1000, 2500];
  const reduced = useReducedMotion();

  const [ownBalance, setOwnBalance] = useState(props.defaultBalance ?? 840);
  const balance = props.balance ?? ownBalance;
  const [credits, setCredits] = useState(props.defaultCredits ?? packs[1] ?? packs[0] ?? 5000);
  const [auto, setAuto] = useState(props.defaultAutoTopup ?? { enabled: false, threshold: 1000 });
  const [methodIndex, setMethodIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const quote = quoteCredits(credits, pricing);
  const method = methods[methodIndex % Math.max(methods.length, 1)] ?? SAMPLE_PAYMENT_METHODS[0]!;
  const fullDays = usage.length > 1 ? usage.slice(0, -1) : usage;
  const average = Math.round(fullDays.reduce((s, d) => s + d.credits, 0) / Math.max(fullDays.length, 1));
  const daysLeft = average > 0 ? Math.floor(balance / average) : 0;
  const low = balance < auto.threshold;

  useEffect(
    () => () => {
      abortRef.current?.abort();
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const reportAuto = (next: { enabled: boolean; threshold: number }) => {
    setAuto(next);
    props.onAutoTopupChange?.({ ...next, credits: quote.total });
    setMessage(
      next.enabled
        ? `Auto top-up on below ${formatCredits(next.threshold)} credits`
        : "Auto top-up off",
    );
    setPhase("idle");
  };

  const buy = async () => {
    if (phase === "processing") return;
    const order: CreditOrder = { ...quote, paymentMethodId: method.id };
    setPhase("processing");
    setMessage(
      `Charging ${method.brand === "visa" ? "Visa" : "Mastercard"} ending ${method.last4}`,
    );
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      if (props.onPurchase) {
        await props.onPurchase(order, controller.signal);
      } else {
        await new Promise<void>((resolve, reject) => {
          const t = setTimeout(resolve, 1200);
          controller.signal.addEventListener("abort", () => {
            clearTimeout(t);
            reject(new DOMException("Aborted", "AbortError"));
          });
        });
      }
      if (controller.signal.aborted) return;
      const nextBalance = balance + order.total;
      if (props.balance === undefined) setOwnBalance(nextBalance);
      props.onPurchased?.(order, nextBalance);
      setPhase("done");
      setMessage(
        props.onPurchase
          ? `Added ${formatCredits(order.total)} credits.`
          : `Added ${formatCredits(order.total)} credits. Nothing was charged.`,
      );
      timerRef.current = setTimeout(() => {
        setPhase("idle");
        setMessage(null);
      }, 4000);
    } catch (err) {
      if (controller.signal.aborted) return;
      setPhase("error");
      setMessage(err instanceof Error && err.message ? err.message : "Payment failed. Try again or change card.");
    }
  };

  const statusText = useMemo(() => {
    if (message) return message;
    return props.onPurchase ? "Secure checkout" : labels.simulated;
  }, [message, props.onPurchase, labels.simulated]);

  return (
    <div className="@container w-full max-w-[480px]">
    <section
      aria-label={labels.regionLabel}
      className={cn(
        "w-full overflow-hidden rounded-[24px] border border-border bg-surface font-sans text-[13px] leading-[18.2px] text-foreground antialiased",
        "@max-[450px]:rounded-none @max-[450px]:border-0 @max-[450px]:bg-transparent",
        props.className,
      )}
    >
      <BalanceSection
        balance={balance}
        usage={usage}
        average={average}
        daysLeft={daysLeft}
        low={low}
        labels={labels}
      />
      <div className="flex flex-col gap-3 border-t border-border px-6 @max-[450px]:border-t-0 pt-4 pb-2 @max-[450px]:px-4">
        <AddCreditsHeader pricing={pricing} labels={labels} />
        <PackPicker packs={packs} credits={credits} pricing={pricing} onSelect={setCredits} />
        <AmountSlider credits={credits} range={range} labels={labels} onChange={setCredits} />
      </div>
      <div className="flex flex-col gap-3 border-t border-border px-6 @max-[450px]:border-t-0 py-4 @max-[450px]:px-4">
        <AutoTopup
          enabled={auto.enabled}
          threshold={auto.threshold}
          thresholds={thresholds}
          labels={labels}
          onToggle={(enabled) => reportAuto({ ...auto, enabled })}
          onThreshold={(threshold) => reportAuto({ ...auto, threshold })}
        />
      </div>
      <PaymentRow
        method={method}
        labels={labels}
        onChange={() => {
          const next = (methodIndex + 1) % Math.max(methods.length, 1);
          setMethodIndex(next);
          const m = methods[next];
          if (m) props.onPaymentMethodChange?.(m.id);
        }}
      />
      <div className="flex flex-col gap-3 border-t border-border px-6 @max-[450px]:border-t-0 pt-4 pb-3 @max-[450px]:px-4">
        <div className="flex h-[35px] items-start justify-between gap-3">
          <div>
            <p className="flex items-baseline gap-1 text-[13px] leading-[18.2px] font-medium text-foreground">
              <RollingNumber text={formatCredits(quote.total)} />
              <span>{labels.credits}</span>
            </p>
            <p className="flex items-baseline gap-1 text-xs leading-[16.8px] text-muted">
              <span>{labels.includesBonus}</span>
              <RollingNumber text={formatCredits(quote.bonus)} />
              <span>bonus</span>
            </p>
          </div>
          <RollingNumber
            text={formatMoney(quote.price, pricing.currency)}
            className="text-[13px] leading-[18.2px] font-medium text-foreground"
          />
        </div>
        <button
          type="button"
          aria-busy={phase === "processing"}
          onClick={buy}
          className={cn(
            "flex h-[38px] w-full items-center justify-center gap-2 rounded-[14px] border px-4 text-[13px] leading-[18.85px] font-medium text-[var(--control-thumb)] transition-[filter,transform] hover:brightness-[1.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.99]",
            ACCENT_BG,
            "border-transparent",
          )}
        >
          {phase === "processing" && (
            <LoaderCircle size={16} strokeWidth={1.5} className="animate-spin" aria-hidden="true" />
          )}
          {phase === "done" && <Check size={16} strokeWidth={1.5} aria-hidden="true" />}
          {phase === "error" && <RotateCw size={16} strokeWidth={1.5} aria-hidden="true" />}
          {phase === "processing"
            ? labels.processing
            : phase === "done"
              ? labels.added
              : phase === "error"
                ? labels.tryAgain
                : labels.buy}
        </button>
        <div role="status" aria-live="polite" className="flex h-5 items-center justify-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={statusText}
              initial={{ opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              transition={{ duration: reduced ? 0 : 0.16 }}
              className={cn(
                "inline-flex items-center gap-1.5 text-xs leading-[16.8px]",
                phase === "done"
                  ? "text-[var(--success)]"
                  : phase === "error"
                    ? "text-[var(--danger)]"
                    : "text-muted",
              )}
            >
              {phase === "done" ? (
                <Check size={14} strokeWidth={1.5} aria-hidden="true" />
              ) : phase === "error" ? (
                <TriangleAlert size={14} strokeWidth={1.5} aria-hidden="true" />
              ) : phase === "processing" ? (
                <LoaderCircle size={14} strokeWidth={1.5} className="animate-spin" aria-hidden="true" />
              ) : message ? (
                <RotateCw size={14} strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Info size={14} strokeWidth={1.5} aria-hidden="true" />
              )}
              <bdi dir="ltr">{statusText}</bdi>
            </motion.span>
          </AnimatePresence>
        </div>
      </div>
    </section>
    </div>
  );
}

export default CreditTopup;
