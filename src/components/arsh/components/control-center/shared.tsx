import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { isRtl } from "./types";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";

/** Crossfades icon/text swaps with a short blur, per the reference motion. */
export function Swap({ swapKey, children, className }: {
  swapKey: string;
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <span className={`relative inline-flex shrink-0 ${className ?? ""}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={swapKey}
          className="inline-flex"
          initial={reduced ? { opacity: 0 } : { opacity: 0, filter: "blur(4px)", scale: 0.92 }}
          animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, filter: "blur(4px)", scale: 0.92 }}
          transition={pickTransition(reduced, {
            duration: motionTokens.morph.enterDuration,
            ease: motionTokens.ease.standard,
          })}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function TileIcon({ on, swapKey, children }: {
  on: boolean;
  swapKey: string;
  children: ReactNode;
}) {
  return (
    <motion.span
      animate={{
        backgroundColor: on ? "var(--accent)" : "var(--surface)",
        color: on ? "var(--control-thumb)" : "var(--text-secondary)",
      }}
      transition={{ duration: motionTokens.duration.standard, ease: motionTokens.ease.standard }}
      className="inline-flex size-9 shrink-0 items-center justify-center rounded-full"
    >
      <Swap swapKey={swapKey}>{children}</Swap>
    </motion.span>
  );
}

export function Switch({ checked, label, onToggle }: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLButtonElement>(null);
  const [rtl, setRtl] = useState(false);
  useEffect(() => setRtl(isRtl(ref.current)), []);
  return (
    <button
      ref={ref}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className="relative h-6 w-10 shrink-0 cursor-pointer rounded-full p-[3px] outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
    >
      <motion.span
        aria-hidden
        className="absolute inset-0 rounded-full"
        animate={{ backgroundColor: checked ? "var(--accent)" : "var(--control-track)" }}
        transition={{ duration: motionTokens.duration.fast }}
      />
      <motion.span
        aria-hidden
        className="relative block size-[18px] rounded-full bg-control-thumb shadow-[var(--control-thumb-shadow)]"
        animate={{ x: checked ? (rtl ? -16 : 16) : 0 }}
        transition={pickTransition(reduced, motionTokens.spring.snappy)}
      />
    </button>
  );
}

export const tileSurface = (on: boolean) =>
  on
    ? "bg-[color-mix(in_oklab,var(--accent)_14%,var(--surface))]"
    : "bg-[color-mix(in_oklab,var(--foreground)_3%,var(--surface))]";
