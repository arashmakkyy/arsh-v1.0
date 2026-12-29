import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, CircleAlert, Clock } from "lucide-react";
import { pickTransition } from "../../lib/motion-tokens";
import {
  accentBg, accentText, BillingToggle, DEFAULT_PLAN, fmt, mutedText, PromptButton,
  RollingPrice, Swap, type BillingInterval, type Phase, type UpgradePlan,
  type UpgradePromptProps, type UpgradeSelection,
} from "./upgrade-prompt-parts";

export type { BillingInterval, UpgradePlan, UpgradePromptProps, UpgradeSelection };

export function UpgradePrompt(props: UpgradePromptProps) {
  const { used = 50, limit = 50, unit = "AI credits", resetsOn = "Nov 1", plan = DEFAULT_PLAN,
    interval: intervalProp, defaultInterval = "yearly", onIntervalChange, onUpgrade, onUpgraded,
    onDismiss, onContinue, title, description, className = "" } = props;
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("offer");
  const [error, setError] = useState("");
  const [innerInterval, setInnerInterval] = useState<BillingInterval>(defaultInterval);
  const interval = intervalProp ?? innerInterval;
  const abortRef = useRef<AbortController | null>(null);
  const upgradedRef = useRef(false);
  useEffect(() => () => abortRef.current?.abort(), []);

  const currency = plan.currency ?? "$";
  const price = interval === "yearly" ? plan.price.yearly : plan.price.monthly;
  const amount = interval === "yearly" ? plan.price.yearly * 12 : plan.price.monthly;
  const saving =
    plan.price.monthly > 0 ? Math.round((1 - plan.price.yearly / plan.price.monthly) * 100) : 0;
  const success = phase === "success";
  const effectiveLimit = success ? plan.limit : limit;
  const left = Math.max(0, effectiveLimit - used);
  const reached = used >= effectiveLimit;
  const fraction = effectiveLimit > 0 ? Math.min(1, used / effectiveLimit) : 0;
  const simulated = !onUpgrade;

  const setInterval = (v: BillingInterval) => {
    if (intervalProp === undefined) setInnerInterval(v);
    onIntervalChange?.(v);
  };

  const startUpgrade = async () => {
    if (phase === "processing") return;
    const selection: UpgradeSelection = { plan, interval, amount, currency };
    const controller = new AbortController();
    abortRef.current = controller;
    setPhase("processing");
    setError("");
    try {
      if (onUpgrade) await onUpgrade(selection, controller.signal);
      else
        await new Promise<void>((resolve, reject) => {
          const t = window.setTimeout(resolve, 1100);
          controller.signal.addEventListener("abort", () => {
            window.clearTimeout(t);
            reject(new DOMException("Aborted", "AbortError"));
          });
        });
      if (controller.signal.aborted) return;
      setPhase("success");
      if (!upgradedRef.current) {
        upgradedRef.current = true;
        onUpgraded?.(selection);
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(err instanceof Error ? err.message : "Your card was declined. Try another card.");
      setPhase("error");
    }
  };
  const fade = pickTransition(reduce, { duration: 0.16, ease: [0.22, 1, 0.36, 1] });
  const heading = success
    ? `You're on ${plan.name}`
    : (title ?? (reached ? `You've used all ${fmt(limit)} ${unit}` : `${fmt(left)} ${unit} left`));
  const sub = success
    ? "Your new limits are active."
    : (description ?? `Free ${unit} reset ${resetsOn}.`);
  const announcement = phase === "processing"
    ? `Upgrading to ${plan.name}.${simulated ? " Simulated, nothing is charged." : ""}`
    : success ? `You're on ${plan.name}. ${fmt(plan.limit)} ${unit} a month.${simulated ? " Simulated, nothing was charged." : ""}`
    : phase === "reminder" ? `Dismissed. Your ${unit} reset ${resetsOn}.`
    : phase === "error" ? error : "";
  const panel = (active: boolean) => ({
    "aria-hidden": !active || undefined,
    inert: !active || undefined,
    initial: false as const,
    animate: { opacity: active ? 1 : 0, y: active || reduce ? 0 : 4 },
    transition: fade,
    className: `col-start-1 row-start-1 flex flex-col ${active ? "visible" : "pointer-events-none invisible [transition:visibility_0s_linear_160ms]"}`,
  });

  return (
    <section
      aria-label={`Upgrade to ${plan.name}`}
      className={`flex w-full max-w-[440px] flex-col gap-5 rounded-[20px] border border-border bg-surface p-6 font-sans text-[13px] leading-5 tracking-[-0.005em] text-foreground [@media(max-width:419px)]:rounded-none [@media(max-width:419px)]:border-0 [@media(max-width:419px)]:bg-transparent [@media(max-width:419px)]:p-5 ${className}`}
    >
      <header className="flex flex-col gap-1">
        <h3 className="h-[16.5px] text-[15px] font-medium leading-[16.5px] tracking-[-0.015em]">
          <Swap swapKey={success ? "success" : "offer"} reduce={!!reduce}>{heading}</Swap>
        </h3>
        <p className="h-5 text-secondary">
          <Swap swapKey={success ? "success" : "offer"} reduce={!!reduce}>{sub}</Swap>
        </p>
      </header>

      <div className="flex flex-col gap-2">
        <div className="flex h-[23px] items-start justify-between gap-1">
          <span
            className={`flex h-[22px] items-center gap-1.5 rounded-full border px-2 py-0.5 text-[12px] font-medium leading-4 ${
              reached
                ? "border-[color-mix(in_oklab,var(--tone-amber)_24%,var(--surface))] bg-[color-mix(in_oklab,var(--tone-amber)_10%,var(--surface))] text-tone-amber"
                : "border-[color-mix(in_oklab,var(--tone-green)_24%,var(--surface))] bg-[color-mix(in_oklab,var(--tone-green)_10%,var(--surface))] text-tone-green"
            }`}
          >
            {reached ? <CircleAlert aria-hidden="true" className="size-3.5" />
              : <Check aria-hidden="true" className="size-3.5" />}
            <Swap swapKey={`${reached}-${left}`} reduce={!!reduce}>
              {reached ? "Limit reached" : `${fmt(left)} ${unit} left`}
            </Swap>
          </span>
          <span dir="ltr" className={`self-center tabular-nums [unicode-bidi:isolate] ${mutedText}`}>
            <Swap swapKey={String(effectiveLimit)} reduce={!!reduce}>
              {`${fmt(used)} of ${fmt(effectiveLimit)}`}
            </Swap>
          </span>
        </div>
        <div
          role="meter"
          aria-label={`${fmt(used)} of ${fmt(effectiveLimit)} ${unit} used`}
          aria-valuemin={0}
          aria-valuemax={effectiveLimit}
          aria-valuenow={Math.min(used, effectiveLimit)}
          aria-valuetext={`${fmt(used)} of ${fmt(effectiveLimit)} ${unit} used`}
          className="h-1.5 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--foreground)_8%,transparent)]"
        >
          <motion.span
            className={`block h-full rounded-full ${accentBg}`}
            initial={{ width: "0%" }}
            animate={{ width: `${fraction * 100}%` }}
            transition={pickTransition(reduce, { type: "spring", stiffness: 160, damping: 26 })}
          />
        </div>
      </div>

      <div className="grid border-t border-border-subtle pt-5">
        <motion.div {...panel(phase !== "success" && phase !== "reminder")}>
          <div className="flex flex-wrap items-start gap-3">
            <div className="flex min-w-[170px] flex-1 flex-col gap-0.5">
              <RollingPrice currency={currency} value={price} />
              <p
                role={phase === "error" ? "alert" : undefined}
                className={`h-[18px] truncate text-[12px] leading-[18px] ${phase === "error" ? "text-danger" : mutedText}`}
              >
                <span dir="ltr" className="[unicode-bidi:isolate]">{phase === "error" ? error
                  : interval === "yearly" ? `${currency}${fmt(amount)} billed yearly.`
                  : "Billed monthly. Cancel anytime."}</span>
              </p>
            </div>
            <BillingToggle value={interval} saving={saving} disabled={phase === "processing"} onChange={setInterval} />
          </div>
          <ul className="mt-4 flex flex-col gap-2">
            {plan.features.map((f) => (
              <li key={f.id} className="flex items-center gap-2 whitespace-nowrap">
                <Check aria-hidden="true" className={`size-3.5 shrink-0 ${accentText}`} />
                <span dir="ltr" className="truncate [unicode-bidi:isolate]">{f.label}</span>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex gap-2 pt-6 [@media(max-width:359px)]:flex-col">
            <PromptButton
              variant="secondary"
              disabled={phase === "processing"}
              onClick={() => {
                onDismiss?.();
                setPhase("reminder");
              }}
            >
              Maybe later
            </PromptButton>
            <PromptButton variant="primary" grow busy={phase === "processing"} onClick={startUpgrade}>
              {phase === "processing"
                ? "Upgrading"
                : phase === "error"
                  ? "Try again"
                  : `Upgrade to ${plan.name}`}
            </PromptButton>
          </div>
        </motion.div>

        <motion.div {...panel(success)}>
          <dl>
            {plan.limits.map((row, i) => (
              <div
                key={i}
                className="flex h-9 items-center justify-between gap-3 border-b border-border-subtle"
              >
                <dt dir="ltr" className="font-medium text-secondary [unicode-bidi:isolate]">{row.label}</dt>
                <dd dir="ltr" className="text-end [unicode-bidi:isolate]">{row.value}</dd>
              </div>
            ))}
          </dl>
          <p className={`mt-1 text-[12px] leading-[18px] [unicode-bidi:isolate] ${mutedText}`}>
            {`${currency}${fmt(amount)} billed today.${simulated ? " Simulated, nothing was charged." : ""}`}
          </p>
          <div className="mt-auto flex pt-6">
            <PromptButton
              variant="primary"
              grow
              onClick={() => {
                if (onContinue) onContinue();
                else {
                  upgradedRef.current = false;
                  setPhase("offer");
                }
              }}
            >
              Continue
            </PromptButton>
          </div>
        </motion.div>

        <motion.div {...panel(phase === "reminder")}>
          <div className="mt-6 flex gap-3">
            <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-secondary" />
            <div className="flex flex-col gap-1">
              <p className="font-medium">{`We'll remind you ${resetsOn}`}</p>
              <p className="h-5 text-secondary">
                {`Your ${unit} come back then, and everything you made stays put. ${plan.name} is here whenever you need more.`}
              </p>
            </div>
          </div>
          <div className="mt-auto flex pt-6">
            <PromptButton variant="secondary" grow onClick={() => setPhase("offer")}>
              {`See ${plan.name} again`}
            </PromptButton>
          </div>
        </motion.div>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </section>
  );
}

