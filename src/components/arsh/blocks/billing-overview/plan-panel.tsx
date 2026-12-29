import { useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { PLANS, money, quoteFor } from "./data";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import { Bidi, Btn, Rolling, SectionTitle } from "./parts";
import type { BillingOverviewLabels, BillingPeriod, BillingPlan, PlanId } from "./types";
interface Props {
  labels: BillingOverviewLabels;
  current: BillingPlan;
  period: BillingPeriod;
  pickerOpen: boolean;
  draftPeriod: BillingPeriod;
  selected: PlanId;
  notice: string | null;
  onOpen: () => void;
  onClose: () => void;
  onDraftPeriod: (p: BillingPeriod) => void;
  onSelect: (id: PlanId) => void;
  onConfirm: () => void;
}
export function PlanPanel(p: Props) {
  const reduced = useReducedMotion();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const sel = PLANS.find((x) => x.id === p.selected) ?? p.current;
  const quote = quoteFor(p.current, p.period, sel, p.draftPeriod);
  const price = p.period === "yearly" ? p.current.yearlyMonthly : p.current.monthly;
  const enabled = PLANS.filter((x) => x.seats >= 12);
  const onKey = (e: React.KeyboardEvent) => {
    const idx = enabled.findIndex((x) => x.id === p.selected);
    let next = idx;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = Math.min(enabled.length - 1, idx + 1);
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = Math.max(0, idx - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = enabled.length - 1;
    else return;
    e.preventDefault();
    const plan = enabled[next];
    if (plan) {
      p.onSelect(plan.id);
      refs.current[PLANS.findIndex((x) => x.id === plan.id)]?.focus();
    }
  };
  return (
    <section className="min-w-0 px-5 py-4 @max-[780px]:px-4" aria-label={p.labels.currentPlan}>
      <div className="flex items-start justify-between gap-4">
        <SectionTitle>{p.labels.currentPlan}</SectionTitle>
        <span className="text-xs text-muted">
          <Bidi>{p.period === "yearly" ? p.labels.billedYearly : p.labels.billedMonthly}</Bidi>
        </span>
      </div>
      <div className="mt-[18px] flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="relative h-[22px] overflow-hidden text-[15px] leading-[22px] font-medium tracking-[-0.005em]">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={p.current.id}
                className="block"
                initial={{ y: reduced ? 0 : 14, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: reduced ? 0 : -14, opacity: 0 }}
                transition={pickTransition(reduced, motionTokens.spring.smooth)}
              >
                <Bidi>{p.current.name}</Bidi>
              </motion.span>
            </AnimatePresence>
          </div>
          {!p.pickerOpen && (
            <>
              <p className="mt-2 text-[13px] text-secondary">
                <Bidi>{p.period === "yearly" ? "Renews Sep 22, 2027" : "Renews Oct 14, 2026"}</Bidi>
              </p>
              <p className="mt-[3px] text-xs text-muted">
                <Bidi>{p.current.features}</Bidi>
              </p>
            </>
          )}
        </div>
        <div className="shrink-0 text-end">
          <p dir="ltr" className="text-[15px] leading-[22px] font-medium [unicode-bidi:isolate]">
            <Rolling value={money(price)} />{" "}
            <span className="text-[13px] font-normal text-muted">
              <Bidi>{p.labels.perMonth}</Bidi>
            </span>
          </p>
          {!p.pickerOpen && (
            <Btn
              variant={p.notice ? "outline" : "primary"}
              className="mt-2.5"
              onClick={p.onOpen}
              aria-expanded={p.pickerOpen}
            >
              {p.notice ? p.labels.changePlan : p.labels.upgrade}
            </Btn>
          )}
        </div>
      </div>
      <AnimatePresence initial={false}>
        {p.pickerOpen && (
          <motion.div
            key="picker"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={pickTransition(reduced, motionTokens.spring.gentle)}
            className="overflow-hidden"
          >
            <div className="mt-3 flex flex-wrap items-start justify-between gap-3 border-t border-border-subtle pt-3">
              <div>
                <p className="text-[13px] font-medium">{p.labels.changePlan}</p>
                <p className="mt-0.5 text-xs text-muted">
                  <Bidi>{p.labels.yearlySaves}</Bidi>
                </p>
              </div>
              <div className="relative flex rounded-[13px] bg-surface-muted p-[3px]" role="group" aria-label="Billing period">
                {(["monthly", "yearly"] as const).map((per) => (
                  <button
                    key={per}
                    type="button"
                    aria-pressed={p.draftPeriod === per}
                    onClick={() => p.onDraftPeriod(per)}
                    className={cn(
                      "relative h-[30px] cursor-pointer rounded-[11px] px-3.5 text-[13px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
                      p.draftPeriod === per ? "text-accent dark:text-foreground" : "text-foreground",
                    )}
                  >
                    {p.draftPeriod === per && (
                      <motion.span
                        layoutId="billing-period-pill"
                        className="absolute inset-0 rounded-[11px] bg-surface shadow-[0_1px_3px_rgb(0_0_0/0.12)]"
                        transition={pickTransition(reduced, motionTokens.spring.responsive)}
                      />
                    )}
                    <span className="relative">{per === "monthly" ? p.labels.monthly : p.labels.yearly}</span>
                  </button>
                ))}
              </div>
            </div>
            <div
              role="radiogroup"
              aria-label={p.labels.changePlan}
              onKeyDown={onKey}
              className="relative mt-3 rounded-lg border border-border bg-surface-muted/60 p-[2px] dark:bg-surface-muted"
            >
              {PLANS.map((plan, i) => {
                const disabled = plan.seats < 12;
                const active = p.selected === plan.id;
                const planPrice = p.draftPeriod === "yearly" ? plan.yearlyMonthly : plan.monthly;
                return (
                  <button
                    key={plan.id}
                    ref={(el) => {
                      refs.current[i] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={disabled}
                    onClick={() => p.onSelect(plan.id)}
                    className={cn(
                      "relative flex h-[52px] w-full items-center justify-between gap-3 rounded-lg px-3.5 text-start outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
                      disabled ? "cursor-not-allowed text-muted" : "cursor-pointer",
                      active && !disabled && "text-accent dark:text-foreground",
                    )}
                  >
                    {active && !disabled && (
                      <motion.span
                        layoutId="billing-plan-highlight"
                        className="absolute inset-0 rounded-lg border border-border bg-[color-mix(in_oklab,var(--accent)_8%,var(--surface))]"
                        transition={pickTransition(reduced, motionTokens.spring.responsive)}
                      />
                    )}
                    <span className="relative min-w-0">
                      <span className="flex items-baseline gap-2 text-[13px] font-medium">
                        <Bidi>{plan.name}</Bidi>
                        {plan.id === p.current.id && (
                          <span className="text-xs font-normal text-muted">{p.labels.current}</span>
                        )}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-muted">
                        <Bidi>{disabled ? `12 seats in use, ${plan.name} allows ${plan.seats}` : plan.features}</Bidi>
                      </span>
                    </span>
                    <span className="relative flex shrink-0 items-center gap-3">
                      <span className="text-end">
                        <span className="block text-[13px] font-medium">
                          <Rolling value={money(planPrice)} />
                          <span className="font-normal text-muted">/mo</span>
                        </span>
                        <span className="mt-0.5 block text-xs text-muted">
                          <Bidi>
                            {p.draftPeriod === "yearly"
                              ? `${money(plan.yearlyMonthly * 12)} ${p.labels.aYear}`
                              : p.labels.billedMonthlyShort}
                          </Bidi>
                        </span>
                      </span>
                      <span
                        aria-hidden
                        className={cn(
                          "flex size-[18px] items-center justify-center rounded-[5px] border",
                          active && !disabled
                            ? "border-accent bg-accent text-accent-foreground dark:text-background"
                            : "border-border-strong bg-surface text-transparent",
                        )}
                      >
                        <Check className="size-3" strokeWidth={2.5} />
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-3.5 flex flex-wrap items-end justify-between gap-3" aria-live="polite">
              <div>
                <p className="text-xs text-secondary">{p.labels.dueToday}</p>
                <p className="mt-0.5 text-[15px] leading-5 font-medium">
                  <Rolling value={money(quote.due, true)} />
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  <Bidi>{quote.note}</Bidi>
                </p>
              </div>
              <div className="flex gap-2 @max-[480px]:w-full">
                <Btn variant="ghost" className="@max-[480px]:flex-1" onClick={p.onClose}>
                  {p.labels.cancel}
                </Btn>
                <Btn variant="primary" className="@max-[480px]:flex-1" disabled={quote.isCurrent} onClick={p.onConfirm}>
                  {quote.confirmLabel}
                </Btn>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {!p.pickerOpen && p.notice && (
        <p className="mt-3.5 flex items-start gap-2 border-t border-border-subtle pt-3 text-xs text-secondary" role="status">
          <Check className="mt-px size-3.5 shrink-0 text-success" aria-hidden />
          <Bidi>{p.notice}</Bidi>
        </p>
      )}
    </section>
  );
}