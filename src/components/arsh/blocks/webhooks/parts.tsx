import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Copy } from "lucide-react";
import { motionTokens, pickTransition } from "./motion";
import type { WebhooksLabels } from "./types";

const EASE = motionTokens.ease.standard;

/** Text that swaps with a short rise/fade when its value changes. */
export function SwapText({ text, className = "" }: { text: string; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <span className={`relative inline-flex overflow-hidden ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={pickTransition(reduced, { duration: 0.28, ease: EASE })}
          className="block whitespace-nowrap"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Odometer-style rolling characters; each glyph rolls to its new value. */
export function Roll({ value, className = "" }: { value: string; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <span aria-hidden="true" dir="ltr" className={`inline-flex ${className}`}>
      {value.split("").map((ch, i) => (
        <span key={`${i}-${value.length}`} className="relative inline-block overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={ch}
              initial={reduced ? { opacity: 0 } : { y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { y: "-100%", opacity: 0 }}
              transition={pickTransition(reduced, { duration: 0.42, ease: EASE })}
              className="inline-block"
            >
              {ch}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

export type BadgeTone = "green" | "red" | "amber" | "neutral";

const BADGE_TONES: Record<BadgeTone, string> = {
  green:
    "border-[color-mix(in_oklab,var(--tone-green)_30%,transparent)] bg-[color-mix(in_oklab,var(--tone-green)_9%,var(--surface))] text-tone-green",
  red: "border-[color-mix(in_oklab,var(--danger)_30%,transparent)] bg-[color-mix(in_oklab,var(--danger)_8%,var(--surface))] text-danger",
  amber:
    "border-[color-mix(in_oklab,var(--tone-amber)_32%,transparent)] bg-[color-mix(in_oklab,var(--tone-amber)_10%,var(--surface))] text-tone-amber",
  neutral: "border-transparent bg-[color-mix(in_oklab,var(--foreground)_6%,var(--surface))] text-secondary",
};

export function Badge({
  tone,
  className = "",
  children,
}: {
  tone: BadgeTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex h-[22px] shrink-0 items-center justify-center gap-1 rounded-full border px-2 text-xs leading-4 font-medium whitespace-nowrap ${BADGE_TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

const ORB_HUES = [255, 232, 278, 214, 246, 292];

/** Glossy gradient orb standing in for a person's avatar photo. */
export function AvatarOrb({ name, size = 20 }: { name: string; size?: number }) {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) % 997;
  const hue = ORB_HUES[hash % ORB_HUES.length] ?? 255;
  return (
    <span
      aria-hidden="true"
      className="relative shrink-0 overflow-hidden rounded-full border border-border"
      style={{ width: size, height: size }}
    >
      <span
        className="absolute inset-0 rounded-full"
        style={{
          background: [
            `radial-gradient(circle closest-side at 36% 30%, oklch(97% 0.02 ${hue}) 0%, oklch(97% 0.02 ${hue} / 0) 40%)`,
            `radial-gradient(ellipse 90% 42% at 50% 102%, oklch(90% 0.045 72) 0%, oklch(90% 0.045 72 / 0) 72%)`,
            `radial-gradient(circle closest-side at 42% 44%, oklch(72% 0.13 ${hue}) 0%, oklch(60% 0.16 ${hue + 8}) 62%, oklch(78% 0.05 ${hue + 42}) 100%)`,
          ].join(","),
        }}
      />
      <span className="absolute inset-0 rounded-full shadow-[inset_0_1px_1px_oklch(100%_0_0/0.6),inset_0_-2px_3px_oklch(88%_0.05_72/0.8),inset_2px_0_3px_oklch(80%_0.04_300/0.45),inset_-2px_0_3px_oklch(88%_0.04_80/0.55)]" />
    </span>
  );
}

export function SecondaryButton({
  onClick,
  ariaLabel,
  className = "",
  children,
}: {
  onClick?: () => void;
  ariaLabel?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`inline-flex h-8 cursor-pointer items-center justify-center gap-2 rounded-[13px] border border-[color-mix(in_oklab,var(--foreground)_7%,transparent)] bg-surface px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-foreground transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${className}`}
    >
      {children}
    </button>
  );
}

export function CopyButton({
  text,
  labels,
  onCopied,
}: {
  text: string;
  labels: WebhooksLabels;
  onCopied?: (ok: boolean) => void;
}) {
  const [phase, setPhase] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | null>(null);
  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);
  const copy = async () => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      ok = false;
    }
    setPhase(ok ? "copied" : "failed");
    onCopied?.(ok);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPhase("idle"), 1600);
  };
  const word = phase === "copied" ? labels.copied : phase === "failed" ? labels.copyFailed : labels.copy;
  return (
    <SecondaryButton onClick={copy} ariaLabel={labels.copy}>
      {phase === "copied" ? (
        <Check aria-hidden="true" className="size-4 shrink-0" />
      ) : (
        <Copy aria-hidden="true" className="size-4 shrink-0" />
      )}
      <span className="relative grid text-start">
        <span aria-hidden="true" className="invisible [grid-area:1/1]">{labels.copied}</span>
        <span className="[grid-area:1/1]">
          <SwapText text={word} />
        </span>
      </span>
      <span role="status" className="sr-only">
        {phase === "copied" ? labels.copied : phase === "failed" ? labels.copyFailed : ""}
      </span>
    </SecondaryButton>
  );
}
