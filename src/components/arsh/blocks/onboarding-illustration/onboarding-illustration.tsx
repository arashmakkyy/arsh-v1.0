import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import { STEPS } from "./scenes";
import { OnboardingArt } from "./art";
import { DEFAULT_LABELS, type OnboardingIllustrationProps } from "./types";

const BTN =
  "flex h-8 cursor-pointer items-center justify-center gap-2 rounded-[13px] border px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)]";

export function OnboardingIllustration({
  className,
  labels: labelOverrides,
  onGetStarted,
}: OnboardingIllustrationProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const parallaxX = useSpring(rawX, { stiffness: 160, damping: 22, mass: 0.6 });
  const parallaxY = useSpring(rawY, { stiffness: 160, damping: 22, mass: 0.6 });

  const scene = STEPS[step] ?? STEPS[0]!;
  const last = step === STEPS.length - 1;
  const transition = pickTransition(reduced, motionTokens.spring.gentle);

  const go = (next: number) => {
    const clamped = Math.min(STEPS.length - 1, Math.max(0, next));
    if (clamped === step) return;
    setDirection(clamped > step ? 1 : -1);
    setStep(clamped);
  };

  const onPointerMove = (event: React.PointerEvent) => {
    if (reduced || event.pointerType !== "mouse") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    rawX.set(((event.clientX - rect.left) / rect.width - 0.5) * 8);
    rawY.set(((event.clientY - rect.top) / rect.height - 0.5) * 6);
  };

  const resetParallax = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <section
      aria-label={labels.card}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") go(step + 1);
        if (event.key === "ArrowLeft") go(step - 1);
      }}
      className={cn(
        "@container relative w-full max-w-[440px] overflow-hidden rounded-3xl border border-border bg-surface text-foreground",
        className,
      )}
    >
      <div
        ref={stageRef}
        onPointerMove={onPointerMove}
        onPointerLeave={resetParallax}
        className="relative bg-[color:color-mix(in_oklab,var(--accent)_8%,var(--surface))] px-5 pt-11 pb-[17px] dark:bg-[color:color-mix(in_oklab,var(--accent)_14%,var(--surface))] @max-[437px]:px-3 @max-[437px]:pb-[13px]"
      >
        <OnboardingArt
          scene={scene}
          transition={transition}
          parallaxX={parallaxX}
          parallaxY={parallaxY}
        />
        {!last && (
          <button
            type="button"
            onClick={() => go(STEPS.length - 1)}
            className="absolute end-2.5 top-2.5 flex h-8 cursor-pointer items-center rounded-[13px] border border-transparent px-3 text-[13px] leading-[18.85px] font-medium text-secondary transition-colors duration-150 outline-none hover:bg-[color:color-mix(in_oklab,var(--foreground)_6%,transparent)] focus-visible:ring-2 focus-visible:ring-[color:var(--accent)]"
          >
            <bdi>{labels.skip}</bdi>
          </button>
        )}
      </div>

      <div className="px-6 py-5 @max-[437px]:p-4">
        <div aria-live="polite" className="relative min-h-[72px] @max-[437px]:min-h-[88px]">
          <AnimatePresence initial={false} mode="wait" custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              initial={reduced ? { opacity: 0 } : { opacity: 0, x: 10 * direction }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, x: -10 * direction }}
              transition={pickTransition(reduced, {
                duration: motionTokens.duration.standard,
                ease: motionTokens.ease.standard,
              })}
            >
              <h2 dir="auto" className="text-[15px] leading-[16.5px] font-medium tracking-[-0.075px]">
                {scene.title}
              </h2>
              <p
                dir="auto"
                className="mt-1.5 text-[13px] leading-[18.85px] tracking-[-0.07px] text-secondary"
              >
                {scene.description}
              </p>
              <span className="sr-only">{labels.stepOf(step + 1, STEPS.length)}</span>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-5 flex items-center justify-between @max-[437px]:mt-4">
          <div role="group" aria-label={labels.steps} className="-ms-1.5 flex items-center">
            {STEPS.map((item, i) => (
              <button
                key={item.title}
                type="button"
                aria-label={labels.goToStep(i + 1, item.title)}
                aria-current={i === step ? "step" : undefined}
                onClick={() => go(i)}
                className="flex h-8 cursor-pointer items-center rounded-full px-[5px] outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)]"
              >
                <span
                  className={cn(
                    "block h-1.5 rounded-full transition-[width,background-color] duration-300",
                    i === step
                      ? "w-5 bg-[color:var(--accent)] dark:bg-[color:color-mix(in_oklab,var(--accent)_82%,white)]"
                      : i < step
                        ? "w-1.5 bg-[color:var(--text-muted)]"
                        : "w-1.5 bg-[color:var(--control-track)]",
                  )}
                />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => go(step - 1)}
              className={cn(
                BTN,
                "border-[color:color-mix(in_oklab,var(--border)_55%,transparent)] bg-surface text-foreground enabled:hover:bg-surface-muted disabled:cursor-default @max-[437px]:w-8 @max-[437px]:px-0",
              )}
            >
              <ArrowLeft size={16} strokeWidth={1.5} className="shrink-0 rtl:-scale-x-100" />
              <span className="@max-[437px]:sr-only">
                <bdi>{labels.back}</bdi>
              </span>
            </button>
            <button
              type="button"
              onClick={() => (last ? onGetStarted?.() : go(step + 1))}
              className={cn(
                BTN,
                "w-32 border-[color:var(--accent)] bg-[color:var(--accent)] text-white hover:border-[color:var(--accent-strong)] hover:bg-[color:var(--accent-strong)] dark:border-[color:color-mix(in_oklab,var(--accent)_82%,white)] dark:bg-[color:color-mix(in_oklab,var(--accent)_82%,white)] dark:hover:border-[color:var(--accent)] dark:hover:bg-[color:var(--accent)]",
              )}
            >
              <bdi>{last ? labels.getStarted : labels.next}</bdi>
              {!last && (
                <ArrowRight size={16} strokeWidth={1.5} className="shrink-0 rtl:-scale-x-100" />
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
