import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "./cn";
import { Counter } from "./counter";
import {
  PLANS,
  STOPS,
  money,
  planTotal,
  recommend,
  yearlySaving,
  type Billing,
  type Plan,
  type PlanId,
} from "./data";
import { pickTransition } from "./motion";
import { FOCUS, PlanCard, SUCCESS_INK } from "./parts";
import { Controls, PANEL } from "./controls";

export function PricingCalculator({ className }: { className?: string }) {
  const reduced = useReducedMotion();
  const [seatIndex, setSeatIndex] = useState(12);
  const [billing, setBilling] = useState<Billing>("yearly");
  const [manualPick, setManualPick] = useState<PlanId | null>(null);
  const [trial, setTrial] = useState<"idle" | "starting" | "started">("idle");
  const [announcement, setAnnouncement] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const seats = STOPS[seatIndex] ?? 20;
  const recommended = recommend(seats);
  const selectedId = manualPick ?? recommended;
  const selected = PLANS.find((p) => p.id === selectedId) ?? PLANS[1]!;
  const total = planTotal(selected, billing, seats);
  const saving = yearlySaving(selected, seats);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const pickBilling = (next: Billing) => {
    setBilling(next);
    setAnnouncement(next === "yearly" ? "Yearly billing" : "Monthly billing");
  };

  const pickPlan = (plan: Plan) => {
    setManualPick(plan.id);
    setTrial("idle");
    setAnnouncement(`${plan.name} plan selected for ${seats} seats.`);
  };

  const startTrial = () => {
    if (trial !== "idle") return;
    setTrial("starting");
    timer.current = setTimeout(() => {
      setTrial("started");
      setAnnouncement(`Trial of ${selected.name} started for ${seats} seats.`);
    }, 1100);
  };

  return (
    <section
      className={cn(
        "@container w-full py-2 font-sans text-[13px] leading-[18.85px] text-foreground",
        className,
      )}
    >
      <header className="mx-auto max-w-[544px] text-center">
        <h2 className="text-xl leading-[22px] font-medium">Estimate your plan</h2>
      </header>

      <Controls
        seatIndex={seatIndex}
        seats={seats}
        billing={billing}
        onSeatIndex={setSeatIndex}
        onBilling={pickBilling}
      />

      <ul className="mt-5 grid gap-2 @min-[861px]:grid-cols-3">
        {PLANS.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            billing={billing}
            seats={seats}
            selected={selectedId === plan.id}
            recommended={recommended === plan.id}
            onPick={pickPlan}
            onUseMax={() => setSeatIndex(STOPS.indexOf(10))}
          />
        ))}
      </ul>

      <div className={cn("mt-4 rounded-[20px] py-[18px] ps-6 pe-5 @max-[560px]:px-4", PANEL)}>
        <div className="flex items-center justify-between gap-4 @max-[560px]:flex-col @max-[560px]:items-start @max-[560px]:gap-0">
          <div>
            <p className="text-secondary">
              <bdi dir="ltr">
                {selected.name}, {seats} {seats === 1 ? "seat" : "seats"}
              </bdi>
            </p>
            <p className="mt-[2px] flex items-baseline gap-2 text-xl leading-[26px] font-medium tracking-[-0.02em]">
              <Counter text={money(total)} />
              <span className="text-[13px] leading-[16.9px] font-normal text-secondary">
                {billing === "yearly" ? "per year" : "per month"}
              </span>
            </p>
          </div>
          <div className="flex h-8 items-center">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={billing}
                initial={reduced ? false : { opacity: 0, filter: "blur(4px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, filter: "blur(4px)" }}
                transition={pickTransition(reduced, { duration: 0.18 })}
                className={cn(
                  "flex items-center gap-1.5",
                  billing === "yearly" ? cn("font-medium", SUCCESS_INK) : "text-secondary",
                )}
              >
                {billing === "yearly" ? (
                  <>
                    <Check size={16} strokeWidth={1.5} aria-hidden="true" />
                    <span dir="ltr" className="flex items-baseline gap-1">
                      You save <Counter text={money(saving)} /> a year
                    </span>
                  </>
                ) : (
                  <span dir="ltr" className="flex items-baseline gap-1">
                    Save <Counter text={money(saving)} /> yearly
                  </span>
                )}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>

        <button
          type="button"
          onClick={startTrial}
          aria-busy={trial === "starting"}
          className={cn(
            "mt-4 flex h-[42px] w-full items-center justify-center gap-1.5 rounded-[14px] border border-[color:var(--accent)] bg-[color:var(--accent)] px-[18px] font-medium text-white transition-colors duration-150 dark:border-[color:color-mix(in_oklab,var(--accent)_90%,white)] dark:bg-[color:color-mix(in_oklab,var(--accent)_90%,white)]",
            FOCUS,
          )}
        >
          {trial === "started" && <Check size={16} strokeWidth={1.5} aria-hidden="true" />}
          {trial === "started" ? "Trial started" : `Start ${selected.name} trial`}
        </button>
      </div>

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </section>
  );
}

export default PricingCalculator;
