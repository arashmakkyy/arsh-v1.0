import { ArrowDown, ArrowUp } from "lucide-react";
import { motion } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";
import { RollingNumber } from "./number";
import type { DeltaInfo } from "./types";

const TONE_TEXT: Record<DeltaInfo["tone"], string> = {
  good: "text-(--mt-good)",
  bad: "text-(--mt-bad)",
  neutral: "text-text-secondary",
};

const TONE_BG: Record<DeltaInfo["tone"], string> = {
  good: "bg-[color-mix(in_oklab,var(--mt-good)_8%,transparent)]",
  bad: "bg-[color-mix(in_oklab,var(--mt-bad)_8%,transparent)]",
  neutral: "bg-surface-muted",
};

const TONE_BG_FLASH: Record<DeltaInfo["tone"], string> = {
  good: "bg-[color-mix(in_oklab,var(--mt-good)_17%,transparent)]",
  bad: "bg-[color-mix(in_oklab,var(--mt-bad)_17%,transparent)]",
  neutral: "bg-[color-mix(in_oklab,var(--foreground)_10%,transparent)]",
};

const TONE_BORDER: Record<DeltaInfo["tone"], string> = {
  good: "border-[color-mix(in_oklab,var(--mt-good)_24%,var(--border))]",
  bad: "border-[color-mix(in_oklab,var(--mt-bad)_24%,var(--border))]",
  neutral: "border-border",
};

const TONE_RING: Record<DeltaInfo["tone"], string> = {
  good: "border-(--mt-good)",
  bad: "border-(--mt-bad)",
  neutral: "border-text-secondary",
};

/** The change pill beside a value: arrow, rolling amount, flash ring. */
export function DeltaPill({
  delta,
  reduced,
}: {
  delta: DeltaInfo;
  reduced: boolean;
}) {
  const Arrow = delta.direction < 0 ? ArrowDown : ArrowUp;
  return (
    <motion.span
      className="inline-block overflow-hidden"
      initial={reduced ? false : { width: 0, opacity: 0 }}
      animate={{ width: "auto", opacity: 1 }}
      exit={reduced ? { opacity: 0 } : { width: 0, opacity: 0 }}
      transition={motionTokens.spring.smooth}
    >
      <span
        className={`relative ms-0 inline-flex h-[22px] items-center gap-1 rounded-full border px-2 text-xs leading-4 font-medium whitespace-nowrap transition-colors duration-500 ${TONE_TEXT[delta.tone]} ${delta.flashing ? TONE_BG_FLASH[delta.tone] : TONE_BG[delta.tone]} ${TONE_BORDER[delta.tone]}`}
      >
        {!reduced && delta.flashing ? (
          <motion.span
            key={delta.count}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 rounded-full border ${TONE_RING[delta.tone]}`}
            initial={{ opacity: 0.55, scale: 1 }}
            animate={{ opacity: 0, scale: 1.18 }}
            transition={{ duration: 0.7, ease: motionTokens.ease.enter }}
          />
        ) : null}
        <motion.span
          key={`arrow-${delta.count}`}
          aria-hidden="true"
          className="inline-flex"
          initial={reduced ? false : { y: delta.direction > 0 ? 5 : -5, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={motionTokens.spring.responsive}
        >
          <Arrow size={14} strokeWidth={1.5} />
        </motion.span>
        <bdi dir="ltr"><RollingNumber text={delta.text} direction={delta.direction} reduced={reduced} /></bdi>
      </span>
    </motion.span>
  );
}
