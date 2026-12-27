"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { animate, AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { Button } from "../../components/button";
import SegmentedControl from "../../components/segmented-control";
import { Switch } from "../../components/switch";
import { motionTokens } from "./motion";
import styles from "./plan-comparison.classes";
import { cn } from "./cn";

export interface PlanComparisonPlan {
  id: string;
  name: string;
  description?: string;
  /** Price per billing period, keyed by billing option value. */
  price: Record<string, number>;
}

export interface PlanComparisonFeature {
  label: string;
  /** Cell value per plan id: text, or a boolean for included / not included. */
  values: Record<string, string | boolean>;
  /** Shared features are hidden when "differences only" is on. */
  shared?: boolean;
}

export interface PlanComparisonBillingOption {
  value: string;
  label: string;
}

export interface PlanComparisonProps {
  title?: string;
  description?: string;
  /** Exactly two plans are compared side by side. */
  plans: readonly [PlanComparisonPlan, PlanComparisonPlan];
  features?: PlanComparisonFeature[];
  billingOptions?: PlanComparisonBillingOption[];
  defaultBilling?: string;
  /** Notes shown under the billing switch, keyed by billing option value. */
  billingNotes?: Record<string, string>;
  currency?: string;
  includedLabel?: string;
  notIncludedLabel?: string;
  pricePeriodLabel?: string;
  filterTitle?: string;
  differencesLabel?: string;
  priceNote?: string;
  /** Controlled selected plan id, or omit for internal state. */
  selected?: string | null;
  onSelect?: (planId: string | null) => void;
  className?: string;
}

const DEFAULT_BILLING: PlanComparisonBillingOption[] = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

function Value({ value, includedLabel, notIncludedLabel }: { value: string | boolean; includedLabel: string; notIncludedLabel: string }) {
  if (value === true) return <span className={styles.included}><Check size={16} strokeWidth={1.75} aria-hidden="true" />{includedLabel}</span>;
  if (value === false) return <span className={styles.unavailable}>{notIncludedLabel}</span>;
  return <span>{value}</span>;
}

function AnimatedNumber({ value }: { value: number }) {
  const reduce = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(value);
  const previousValue = useRef(value);

  useEffect(() => {
    if (reduce) {
      previousValue.current = value;
      return;
    }
    const controls = animate(previousValue.current, value, {
      duration: motionTokens.duration.standard,
      ease: [...motionTokens.ease.enter],
      onUpdate: (latest) => setDisplayValue(Math.round(latest)),
    });
    previousValue.current = value;
    return () => controls.stop();
  }, [reduce, value]);

  return <>{reduce ? value : displayValue}</>;
}

/**
 * A two-plan comparison table: pricing animates when the billing period changes, rows spring when shared
 * features are filtered out, and selecting a plan highlights its column. Fully responsive down to narrow widths.
 */
export function PlanComparison({
  title = "Compare plans",
  description = "Only the details that change between plans. Switch billing to see what you would pay.",
  plans,
  features = [],
  billingOptions = DEFAULT_BILLING,
  defaultBilling,
  billingNotes,
  currency = "$",
  includedLabel = "Included",
  notIncludedLabel = "Not included",
  pricePeriodLabel = "per seat / month",
  filterTitle = "What changes",
  differencesLabel = "Show differences only",
  priceNote = "Prices are shown per seat.",
  selected: selectedProp,
  onSelect,
  className,
}: PlanComparisonProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [billing, setBilling] = useState(defaultBilling ?? billingOptions[0]?.value ?? "monthly");
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const [innerSelected, setInnerSelected] = useState<string | null>(null);
  const selected = selectedProp !== undefined ? selectedProp : innerSelected;
  const select = (next: string | null) => { if (selectedProp === undefined) setInnerSelected(next); onSelect?.(next); };
  const rootRef = useRef<HTMLElement>(null);
  const [size, setSize] = useState<"lg" | "md" | "sm" | "xs">("lg");
  useLayoutEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const measure = (width: number) => setSize(width <= 340 ? "xs" : width <= 540 ? "sm" : width <= 720 ? "md" : "lg");
    measure(node.getBoundingClientRect().width);
    const observer = new ResizeObserver(([entry]) => { if (entry) measure(entry.contentRect.width); });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const visibleFeatures = differencesOnly ? features.filter((feature) => !feature.shared) : features;
  const billingNote = billingNotes?.[billing];

  return (
    <section ref={rootRef} className={cn(styles.comparison, className)} data-size={size} aria-labelledby={`${id}-title`}>
      <div className={styles.intro}>
        <div><h2 id={`${id}-title`}>{title}</h2><p>{description}</p></div>
        <div className={styles.billing}>
          <SegmentedControl label="Billing period" value={billing} onValueChange={setBilling} options={billingOptions} />
          {billingNote && <small>{billingNote}</small>}
        </div>
      </div>

      <div className={styles.filter}>
        <div><h3>{filterTitle}</h3><span className={styles.featureCount}><AnimatedNumber value={visibleFeatures.length} /> of {features.length} features</span></div>
        <Switch checked={differencesOnly} onCheckedChange={setDifferencesOnly} label={differencesLabel} />
      </div>

      <div className={styles.matrix} role="table" aria-label={`${plans[0].name} and ${plans[1].name} plan comparison`}>
        <div className={styles.planHeader} role="row">
          <div className={styles.featureHeader} role="columnheader">{filterTitle}</div>
          {plans.map((plan) => (
            <div key={plan.id} className={cn(styles.planCell, selected === plan.id ? styles.planSelected : "")} role="columnheader" aria-label={`${plan.name} plan`}>
              <div className={styles.planTop}><h3>{plan.name}</h3>{plan.description && <span>{plan.description}</span>}</div>
              <div className={styles.price}>
                <span className={styles.priceValue} aria-live="polite" aria-atomic="true">{currency}<AnimatedNumber value={plan.price[billing] ?? 0} /></span>
                <span className={styles.pricePeriod}>{pricePeriodLabel}</span>
              </div>
              <Button type="button" variant={selected === plan.id ? "primary" : "secondary"} className={styles.selectButton} aria-pressed={selected === plan.id} onClick={() => select(selected === plan.id ? null : plan.id)}>
                {selected === plan.id ? "Selected" : `Select ${plan.name}`}
              </Button>
              {selected === plan.id && <motion.span className={styles.selectedRail} layoutId={`${id}-selected-rail`} transition={reduce ? { duration: 0 } : motionTokens.spring.responsive} aria-hidden="true" />}
            </div>
          ))}
        </div>

        <div className={styles.rows} role="rowgroup">
          <AnimatePresence initial={false}>
            {visibleFeatures.map((feature) => (
              <motion.div key={feature.label} className={styles.featureRow} role="row"
                initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                exit={reduce ? undefined : { height: 0, opacity: 0, transition: { height: motionTokens.spring.smooth, opacity: { duration: motionTokens.duration.fast } } }}
                transition={reduce ? { duration: 0 } : { height: motionTokens.spring.smooth, opacity: { duration: motionTokens.duration.standard, ease: [...motionTokens.ease.enter], delay: .04 } }}>
                <div className={styles.featureName} role="rowheader">{feature.label}</div>
                {plans.map((plan) => (
                  <div key={plan.id} className={cn(styles.featureValue, selected === plan.id ? styles.valueSelected : "")} role="cell">
                    <span className={styles.mobilePlan}>{plan.name}</span>
                    <Value value={feature.values[plan.id] ?? ""} includedLabel={includedLabel} notIncludedLabel={notIncludedLabel} />
                  </div>
                ))}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <div className={styles.footer}>
        <span>{priceNote}</span>
        <p className={styles.srOnly} role="status" aria-live="polite">{selected ? `${plans.find((plan) => plan.id === selected)?.name ?? selected} selected` : ""}</p>
      </div>
    </section>
  );
}

export default PlanComparison;
