import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import { BackButton, CheckMark, Progress, SubmitButton, SUCCESS_INK } from "./parts";
import { DEFAULT_LABELS, type MultiStepFormProps } from "./types";

export function MultiStepForm({
  steps,
  onComplete,
  nextLabel = "Continue",
  completeLabel = "Finish",
  initialStep = 0,
  labels: labelOverrides,
  className,
}: MultiStepFormProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const reduced = useReducedMotion();
  const total = steps.length;
  const clamp = (n: number) => Math.min(Math.max(n, 0), Math.max(total - 1, 0));
  const [step, setStep] = useState(() => clamp(initialStep));
  const [done, setDone] = useState(false);
  const [direction, setDirection] = useState(1);
  const headingRef = useRef<HTMLElement | null>(null);
  const navigated = useRef(false);

  useEffect(() => {
    if (navigated.current) headingRef.current?.focus({ preventScroll: true });
  }, [step, done]);

  if (total === 0) return null;
  const current = steps[clamp(step)]!;
  const isLast = step >= total - 1;
  const countLabel = labels.stepCount
    .replace("{current}", String(clamp(step) + 1))
    .replace("{total}", String(total));

  const go = (next: number) => {
    navigated.current = true;
    setDirection(next >= step ? 1 : -1);
    setStep(clamp(next));
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (done) return;
    if (isLast) {
      navigated.current = true;
      setDirection(1);
      setDone(true);
      onComplete?.();
    } else {
      go(step + 1);
    }
  };

  const slide = {
    initial: reduced ? { opacity: 0 } : { x: 20 * direction, opacity: 0 },
    animate: { x: 0, opacity: 1 },
    exit: reduced ? { opacity: 0 } : { x: -20 * direction, opacity: 0 },
  };

  return (
    <form
      onSubmit={onSubmit}
      noValidate={false}
      className={cn(
        "@container w-full rounded-[24px] border border-border bg-surface text-sm leading-[20.3px] tracking-[-0.07px] text-foreground shadow-[0_1px_2px_oklch(0%_0_0/0.04)]",
        className,
      )}
    >
      <Progress
        titles={steps.map((s) => s.title)}
        current={clamp(step)}
        done={done}
        countLabel={countLabel}
        progressLabel={labels.progress}
        reduced={reduced}
      />
      <span aria-live="polite" className="sr-only">
        {countLabel}
      </span>
      <div className="px-[18px] pt-5 @max-[419px]:px-4 @max-[419px]:pt-[18px]">
        <div className="min-h-[176px]">
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            {done ? (
              <motion.section
                key="success"
                role="status"
                {...slide}
                transition={pickTransition(reduced, motionTokens.spring.gentle)}
                className="flex min-h-[176px] flex-col items-center text-center"
              >
                <span className={cn("mt-[44px] flex size-8 items-center justify-center", SUCCESS_INK)}>
                  <CheckMark size={18} reduced={reduced} />
                </span>
                <h2
                  ref={(el) => { headingRef.current = el; }}
                  tabIndex={-1}
                  className="mt-3 text-[15px] leading-[16.5px] font-medium tracking-[-0.45px] outline-none"
                >
                  <bdi>{labels.successTitle}</bdi>
                </h2>
                <p className="mt-2 text-[13px] leading-[18.85px] text-secondary">
                  <bdi>{labels.successNote}</bdi>
                </p>
              </motion.section>
            ) : (
              <motion.fieldset
                key={current.id}
                {...slide}
                transition={pickTransition(reduced, motionTokens.spring.gentle)}
                className="min-w-0"
              >
                <legend
                  ref={(el) => { headingRef.current = el; }}
                  tabIndex={-1}
                  className="float-none w-auto text-[15px] leading-[19.95px] font-medium tracking-[-0.07px] outline-none"
                >
                  <bdi>{current.title}</bdi>
                </legend>
                {current.description ? (
                  <p className="mt-2 text-[13px] leading-[18.85px] text-secondary">
                    <bdi>{current.description}</bdi>
                  </p>
                ) : null}
                <div className="mt-[18px]">{current.content}</div>
              </motion.fieldset>
            )}
          </AnimatePresence>
        </div>
      </div>
      {!done ? (
        <div className="flex items-center justify-end gap-3 px-[18px] pt-5 pb-[18px] @max-[419px]:px-4 @max-[419px]:pt-[18px] @max-[419px]:pb-4">
          <BackButton label={labels.back} disabled={step === 0} onClick={() => go(step - 1)} />
          <SubmitButton label={isLast ? completeLabel : nextLabel} reduced={reduced} />
        </div>
      ) : (
        <div className="pb-[18px] @max-[419px]:pb-4" />
      )}
    </form>
  );
}
