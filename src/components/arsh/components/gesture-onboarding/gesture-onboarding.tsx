import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { useReducedMotion } from "motion/react";
import { Stage } from "./stage";
import { CopyColumn } from "./copy";
import { defaultGestureSteps, type GestureArtwork, type GestureKind, type GestureOnboardingLabels, type GestureStep } from "./types";

export type { GestureArtwork, GestureKind, GestureOnboardingLabels, GestureStep };
export { defaultGestureSteps };

export interface GestureOnboardingProps {
  /** Slides in order. Each step picks one of the four built-in scenes. */
  steps?: GestureStep[];
  /** Index of the first slide. */
  defaultStep?: number;
  /** Glide to the next slide 1.3 seconds after a gesture is done. */
  autoAdvance?: boolean;
  /** Speed of the fingertip hint. 0 holds it in its key pose. */
  speed?: number;
  /** Holds the hint in its key pose, mid gesture. Gestures still work. */
  paused?: boolean;
  /** Photos for the album and post scenes; soft tone tiles show without them. */
  artwork?: GestureArtwork;
  /** Accent color for prompt, ripples, trail, ring, and done marks. */
  accent?: string;
  /** Visible words, for localization. */
  labels?: GestureOnboardingLabels;
  /** Accessible name of the carousel. */
  label?: string;
  /** Called once when a step's gesture is performed. */
  onStepComplete?: (step: GestureStep, index: number) => void;
  /** Called when the summary shows, by finishing or skipping. */
  onComplete?: () => void;
  className?: string;
  style?: CSSProperties;
}

export function GestureOnboarding({
  steps = defaultGestureSteps,
  defaultStep = 0,
  autoAdvance = true,
  speed = 1,
  paused = false,
  artwork,
  accent,
  labels,
  label = "Gesture onboarding",
  onStepComplete,
  onComplete,
  className = "",
  style,
}: GestureOnboardingProps) {
  const total = steps.length;
  const [index, setIndex] = useState(() => Math.min(Math.max(defaultStep, 0), total));
  const [done, setDone] = useState<ReadonlySet<string>>(new Set());
  const [interacting, setInteracting] = useState(false);
  const [hintIdle, setHintIdle] = useState(true);
  const [announce, setAnnounce] = useState("");
  const reduced = useReducedMotion() ?? false;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const rootRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(true);
  const advanceTimer = useRef<number | null>(null);
  const idleTimer = useRef<number | null>(null);
  const completedRef = useRef(false);

  const summary = index >= total;
  const step = summary ? undefined : steps[index];
  const stepDone = step ? done.has(step.id) : false;

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(e?.isIntersecting ?? true), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const goTo = useCallback(
    (next: number) => {
      const clamped = Math.min(Math.max(next, 0), total);
      setIndex(clamped);
      if (clamped >= total) {
        setAnnounce(
          `${labels?.doneTitle ?? "You're all set"}. ${labels?.doneDescription ?? "These gestures work across the app. You can replay this guide any time from Settings."}`,
        );
        if (!completedRef.current) {
          completedRef.current = true;
          onComplete?.();
        }
      } else {
        const s = steps[clamped];
        if (s) setAnnounce(`${clamped + 1} of ${total}: ${s.label}. ${s.prompt}.`);
      }
    },
    [labels, onComplete, steps, total],
  );

  const completeStep = useCallback(
    (s: GestureStep, i: number) => {
      setDone((prev) => {
        if (prev.has(s.id)) return prev;
        const next = new Set(prev);
        next.add(s.id);
        return next;
      });
      setAnnounce(`${s.success}. Step done.`);
      onStepComplete?.(s, i);
      if (autoAdvance) {
        if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
        advanceTimer.current = window.setTimeout(() => goTo(i + 1), reduced ? 350 : 1300);
      }
    },
    [autoAdvance, goTo, onStepComplete, reduced],
  );

  const onInteract = useCallback((active: boolean) => {
    setInteracting(active);
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    if (active) setHintIdle(false);
    else idleTimer.current = window.setTimeout(() => setHintIdle(true), 2400);
  }, []);

  useEffect(
    () => () => {
      if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
      if (idleTimer.current) window.clearTimeout(idleTimer.current);
    },
    [],
  );

  const restart = () => {
    completedRef.current = false;
    setDone(new Set());
    goTo(0);
  };

  const primary = () => {
    if (summary) restart();
    else goTo(index + 1);
  };
  const primaryLabel = summary
    ? (labels?.restart ?? "Practice again")
    : stepDone
      ? index === total - 1
        ? (labels?.finish ?? "Finish")
        : (labels?.next ?? "Next")
      : (labels?.skip ?? "Skip");
  const primaryFilled = summary || stepDone;

  const tabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    let next: number | null = null;
    if (e.key === "Home") next = 0;
    else if (e.key === "End") next = total - 1;
    else if (e.key === "ArrowDown" || e.key === (rtl ? "ArrowLeft" : "ArrowRight")) next = Math.min(i + 1, total - 1);
    else if (e.key === "ArrowUp" || e.key === (rtl ? "ArrowRight" : "ArrowLeft")) next = Math.max(i - 1, 0);
    if (next !== null) {
      e.preventDefault();
      goTo(next);
      rootRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
    }
  };

  const accentVars = useMemo(() => {
    const base = accent ?? "var(--accent)";
    // Dark mode lifts the accent lightness so marks stay luminous on dark
    // surfaces (white labels keep contrast on the lifted fill).
    const lifted = `light-dark(${base}, oklch(from ${base} calc(max(l, min(l + 0.08, 0.63))) c h))`;
    return { "--go-accent": lifted, "--go-accent-ink": lifted } as CSSProperties;
  }, [accent]);

  const copyBlocks = [
    ...steps.map((s) => ({
      key: s.id,
      title: s.title,
      description: s.description,
      prompt: s.prompt,
      success: s.success,
      isDone: done.has(s.id),
    })),
    {
      key: "__summary",
      title: labels?.doneTitle ?? "You're all set",
      description:
        labels?.doneDescription ??
        "These gestures work across the app. You can replay this guide any time from Settings.",
      prompt: "",
      success: `${done.size} of ${total} practiced`,
      isDone: true,
    },
  ];

  return (
    <section
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label={label}
      className={`@container w-full ${className}`}
      style={{ ...accentVars, ...style }}
    >
      <div className="flex flex-col gap-1 rounded-[24px] border border-transparent p-2 @min-[600px]:flex-row @min-[600px]:gap-2 @min-[600px]:border-border @min-[600px]:bg-surface">
        <Stage
          steps={steps}
          index={index}
          total={total}
          done={done}
          summary={summary}
          reduced={reduced}
          hint={inView && hintIdle && !interacting}
          speed={speed}
          paused={paused || speed === 0}
          uid={uid}
          doneTitle={labels?.doneTitle ?? "You're all set"}
          artwork={artwork}
          onDone={completeStep}
          onInteract={onInteract}
        />
        <CopyColumn
          steps={steps}
          copyBlocks={copyBlocks}
          index={index}
          total={total}
          done={done}
          summary={summary}
          reduced={reduced}
          stepsLabel={labels?.steps ?? "Steps"}
          primaryLabel={primaryLabel}
          primaryFilled={primaryFilled}
          onGoTo={goTo}
          onTabKey={tabKey}
          onPrimary={primary}
        />
      </div>
      <p aria-live="polite" className="sr-only">
        {announce}
      </p>
    </section>
  );
}
