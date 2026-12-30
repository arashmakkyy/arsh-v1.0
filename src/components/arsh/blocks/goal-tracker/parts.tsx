import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { Check, CircleAlert, X } from "lucide-react";
import { cn } from "./cn";
import { CONFIDENCE_LABEL } from "./lib";
import { motionTokens, pickTransition } from "./motion";
import type { GoalConfidence } from "./types";

export const CONFIDENCE_TONE: Record<GoalConfidence, string> = {
  "on-track": "bg-tone-green",
  "at-risk": "bg-tone-amber",
  "off-track": "bg-tone-rose",
};
const CONFIDENCE_TEXT: Record<GoalConfidence, string> = {
  "on-track": "text-tone-green",
  "at-risk": "text-tone-amber",
  "off-track": "text-tone-rose",
};

export function Meter({
  progress,
  confidence,
  delay = 0,
  className,
}: {
  progress: number;
  confidence: GoalConfidence;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = useReducedMotion();
  const shown = inView || reduced ? progress : 0;
  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={cn(
        "relative block h-1.5 w-28 shrink-0 overflow-hidden rounded-full bg-surface-muted",
        className,
      )}
    >
      <motion.span
        className={cn("absolute inset-0 rounded-full", CONFIDENCE_TONE[confidence])}
        initial={false}
        animate={{ clipPath: `inset(0 ${(1 - shown) * 100}% 0 0 round 999px)` }}
        transition={pickTransition(reduced, {
          duration: 0.56,
          delay,
          ease: motionTokens.ease.enter,
        })}
      />
    </span>
  );
}

export function AnimatedPercent({ progress, className }: { progress: number; className?: string }) {
  const reduced = useReducedMotion();
  const target = Math.round(progress * 100);
  const [value, setValue] = useState(reduced ? target : 0);
  const fromRef = useRef(0);
  useEffect(() => {
    if (reduced) {
      setValue(target);
      fromRef.current = target;
      return;
    }
    const from = fromRef.current;
    if (from === target) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 560);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(from + (target - from) * eased);
      setValue(next);
      fromRef.current = next;
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, reduced]);
  return (
    <span className={cn("tabular-nums", className)}>
      <bdi dir="ltr">{value}%</bdi>
    </span>
  );
}

const CONFIDENCE_ICON: Record<GoalConfidence, typeof Check> = {
  "on-track": Check,
  "at-risk": CircleAlert,
  "off-track": X,
};

function ConfidenceLine({ confidence, shown }: { confidence: GoalConfidence; shown?: boolean }) {
  const Icon = CONFIDENCE_ICON[confidence];
  return (
    <span
      aria-hidden={shown ? undefined : true}
      className={cn("flex items-center gap-[5px] whitespace-nowrap", !shown && "invisible")}
    >
      <Icon size={14} strokeWidth={1.5} className={shown ? CONFIDENCE_TEXT[confidence] : undefined} />
      {CONFIDENCE_LABEL[confidence]}
    </span>
  );
}

export function ConfidenceBadge({ confidence }: { confidence: GoalConfidence }) {
  return (
    <span className="grid shrink-0 text-secondary [&>*]:[grid-area:1/1]">
      {(Object.keys(CONFIDENCE_LABEL) as GoalConfidence[]).map((key) => (
        <ConfidenceLine key={key} confidence={key} />
      ))}
      <ConfidenceLine confidence={confidence} shown />
    </span>
  );
}

const ORB_TONES = ["--tone-violet", "--tone-sky", "--tone-teal", "--tone-orchid", "--tone-amber"];
const ORB_BY_NAME: Record<string, string> = {
  "Olivia Bennett": "--tone-violet",
  "Ava Mitchell": "--tone-sky",
  "Hannah Walsh": "--tone-teal",
  "Daniel Kim": "--tone-sky",
  "Emma Collins": "--tone-sky",
};

const EMMA_ORB =
  "radial-gradient(circle 5px at 30% 20%, oklch(from var(--tone-sky) 0.96 0.02 calc(h + 22) / 0.72) 0 35%, transparent 100%), radial-gradient(circle 8.5px at 98% 53%, oklch(from var(--tone-orchid) 0.85 0.04 h / 0.85) 0 47%, transparent 100%), radial-gradient(circle 9px at 53% 114%, oklch(from var(--tone-amber) 0.84 0.07 h / 0.68) 0 45%, transparent 100%), radial-gradient(circle 8px at 42% 46%, oklch(from var(--tone-sky) 0.6 0.17 calc(h + 22)) 0 58%, oklch(from var(--tone-sky) 0.68 0.14 calc(h + 22)) 84%, transparent 100%), linear-gradient(135deg, oklch(from var(--tone-sky) 0.87 0.05 calc(h + 22)) 0%, oklch(from var(--tone-orchid) 0.88 0.032 h) 58%, oklch(from var(--tone-amber) 0.84 0.055 h) 100%)";

export function OwnerAvatar({ name, avatar }: { name: string; avatar?: string }) {
  const tone =
    ORB_BY_NAME[name] ??
    ORB_TONES[[...name].reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % ORB_TONES.length];
  return (
    <span
      role="img"
      aria-label={name}
      className="relative grid h-[18px] w-[18px] shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-surface-muted"
      style={
        avatar
          ? undefined
          : {
              background:
                name === "Emma Collins"
                  ? EMMA_ORB
                  : `radial-gradient(circle at 32% 26%, oklch(from var(${tone}) 0.93 0.04 h) 0%, oklch(from var(${tone}) 0.74 0.1 h) 46%, oklch(from var(${tone}) 0.56 0.14 h) 100%)`,
              boxShadow:
                name === "Emma Collins"
                  ? "inset 0 0 0 1px oklch(from var(--tone-sky) 0.42 0.08 calc(h + 22) / 0.38), inset -3px -4px 6px oklch(from var(--tone-amber) 0.72 0.08 h / 0.28)"
                  : "inset 0 0 0 1px oklch(0% 0 0 / 0.08)",
            }
      }
    >
      {avatar ? (
        <img src={avatar} alt="" className="absolute inset-0 h-full w-full rounded-full object-cover" />
      ) : (
        <span className="sr-only">{name}</span>
      )}
    </span>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode };

const btnBase =
  "inline-flex h-8 shrink-0 items-center justify-center gap-2 rounded-[12px] border px-3 text-[13px] leading-[18.2px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none";

export function PrimaryButton({ className, ...props }: BtnProps) {
  return (
    <button
      type="button"
      className={cn(btnBase, "border-foreground bg-foreground text-background disabled:opacity-[0.52]", className)}
      {...props}
    />
  );
}

export function SecondaryButton({ className, ...props }: BtnProps) {
  return (
    <button
      type="button"
      className={cn(btnBase, "border-border bg-surface text-foreground hover:bg-surface-muted disabled:opacity-[0.52]", className)}
      {...props}
    />
  );
}

export function GhostButton({ className, ...props }: BtnProps) {
  return (
    <button
      type="button"
      className={cn(btnBase, "border-transparent text-secondary hover:bg-surface-muted hover:text-foreground", className)}
      {...props}
    />
  );
}
