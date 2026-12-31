import { motion, useReducedMotion } from "motion/react";
import { CreditCard, Folder, Shield, Users } from "lucide-react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import type { PermissionGroup } from "./data";

/** Pale iridescent glass member orb: soft specular highlight, thin
 *  defined rim, bottom crescent band, vertical pool band and secondary
 *  wash over a pastel core. Pinned absolute colors, identical in light
 *  and dark (surface ring is the border). Rim/pool gradients use
 *  closest-side / explicit ellipse sizing so the rim actually renders
 *  at the disc edge instead of past it. */
export function Orb({
  base,
  edge,
  pool,
  poolAt,
  poolW,
  wash,
  washAt,
  bottom,
  rim,
}: {
  base: string;
  edge: string;
  pool: string;
  poolAt: string;
  poolW: string;
  wash: string;
  washAt: string;
  bottom: string;
  rim: string;
}) {
  return (
    <span
      aria-hidden
      className="block size-7 shrink-0 rounded-full border-2 border-surface"
      style={{
        background: [
          `radial-gradient(ellipse 46% 36% at 32% 20%, oklch(100% 0 0 / 0.4) 0%, oklch(100% 0 0 / 0) 72%)`,
          `radial-gradient(circle closest-side at 50% 50%, transparent 84%, ${rim} 97%, ${rim} 100%)`,
          `radial-gradient(ellipse 92% 46% at 50% 110%, ${bottom} 0%, ${bottom} 52%, transparent 80%)`,
          `radial-gradient(ellipse ${poolW} 80% at ${poolAt}, ${pool} 0%, ${pool} 42%, transparent 78%)`,
          `radial-gradient(ellipse 62% 62% at ${washAt}, ${wash} 0%, transparent 72%)`,
          `radial-gradient(ellipse 100% 100% at 44% 38%, ${base} 0%, ${base} 52%, ${edge} 100%)`,
        ].join(", "),
        boxShadow: "0 0 0 2px var(--surface)",
      }}
    />
  );
}

/** Owner lock glyph: open shackle with keyhole dot, stroke 1.6 (reference
 *  anatomy; not the closed lucide padlock). */
export function LockGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className={cn("size-3.5 shrink-0", className)}
    >
      <path d="M18 10.9971C17.6078 10.1968 16.5481 9.02153 14.3703 9.07154C14.3703 9.07154 12.6431 8.99652 10.6906 8.99652C8.73815 8.99652 7.82408 9.04224 6.25999 9.07154C5.25872 9.04653 3.35629 9.2716 2.48017 11.3472C1.90444 13.0976 1.87941 16.7736 2.22986 18.6241C2.30495 19.5744 2.80559 20.8998 4.35757 21.6C5.30878 22.1001 6.83573 21.9 7.98719 22.0001M5.98464 8.1963C5.93458 5.82065 5.83445 3.94514 8.58796 2.39472C9.51414 2.01962 10.8909 1.69453 12.5931 2.49475C14.3703 3.57004 14.5917 4.70802 14.7458 4.99543C15.1713 6.12074 14.9461 7.72117 14.9961 8.37135" />
      <path d="M15.5 19.7351C15.5 20.9792 14.4911 21.9656 13.2552 21.9656C12.0194 21.9656 11 20.9792 11 19.7351C11 18.4911 12.0194 17.4915 13.2552 17.4915C14.4911 17.4915 15.5 18.4911 15.5 19.7351Z" />
      <path d="M22 15.8482L20.3731 14.3089C19.6 13.5692 18.95 14.2149 18.6264 14.4906L17.2156 15.8482L15.225 17.7909M17.2156 15.8482L18.825 17.3936" />
    </svg>
  );
}

/** Single rolling digit: 1.2em window, -0.1em margins, baseline-aligned. */
export function RollingDigit({ digit }: { digit: number }) {
  const reduced = useReducedMotion();
  return (
    <span className="relative -my-[0.1em] inline-block h-[1.2em] w-[0.66em] shrink-0 overflow-hidden align-[-0.1em]">
      <motion.span
        aria-hidden
        className="absolute inset-x-0 top-[calc((1.2em-1lh)/2)] flex flex-col"
        initial={false}
        animate={{ y: `${-digit}em` }}
        transition={pickTransition(reduced, motionTokens.spring.smooth)}
      >
        {Array.from({ length: 10 }, (_, i) => (
          <span
            key={i}
            className="h-[1em] text-center leading-[inherit] transition-opacity duration-300"
            style={{ opacity: i === digit ? 1 : 0 }}
          >
            {i}
          </span>
        ))}
      </motion.span>
      <span className="sr-only">{digit}</span>
    </span>
  );
}

export type BoxState = "on" | "mixed" | "off";

/** 16px tri-state checkbox visual matching the reference anatomy. */
export function Box({ state, locked }: { state: BoxState; locked?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative block size-4 shrink-0 rounded-[5px] border transition-colors duration-150",
        // Check is white in both themes (accent-foreground flips dark in
        // dark theme; the reference keeps a white check on bright blue,
        // including the locked owner column).
        state === "on" && !locked && "border-accent bg-accent text-white shadow-[inset_0_1px_0_oklch(100%_0_0/0.14)] dark:border-[color:color-mix(in_oklab,var(--accent)_90%,white)] dark:bg-[color:color-mix(in_oklab,var(--accent)_90%,white)]",
        state === "on" && locked &&
          "border-[color:color-mix(in_oklab,var(--accent)_42%,var(--surface))] bg-[color:color-mix(in_oklab,var(--accent)_42%,var(--surface))] text-white",
        state === "mixed" &&
          "border-accent bg-[color:color-mix(in_oklab,var(--accent)_12%,var(--surface))] text-accent dark:border-[color:color-mix(in_oklab,var(--accent)_90%,white)] dark:text-[color:color-mix(in_oklab,var(--accent)_90%,white)]",
        state === "off" &&
          "border-[color:color-mix(in_oklab,var(--foreground)_32%,var(--surface))] bg-surface text-transparent",
      )}
    >
      <svg viewBox="0 0 16 16" className="absolute inset-0 size-4" fill="none">
        <motion.path
          d="M4.3 8.4 6.8 10.9 11.8 5.4"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{ opacity: state === "on" ? 1 : 0, pathLength: state === "on" ? 1 : 0.4 }}
          transition={{ duration: 0.16, ease: motionTokens.ease.enter }}
        />
        <motion.path
          d="M5 8h6"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          initial={false}
          animate={{ opacity: state === "mixed" ? 1 : 0 }}
          transition={{ duration: 0.14, ease: motionTokens.ease.enter }}
        />
      </svg>
    </span>
  );
}

const GROUP_ICONS = { folder: Folder, users: Users, card: CreditCard, shield: Shield } as const;

export function GroupIcon({ icon }: { icon: PermissionGroup["icon"] }) {
  const Icon = GROUP_ICONS[icon];
  return <Icon aria-hidden size={16} strokeWidth={1.5} className="shrink-0" />;
}

/** Amber unsaved-change dot (5px). */
export function UnsavedDot({ className }: { className?: string }) {
  return (
    <motion.span
      aria-hidden
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={motionTokens.spring.snappy}
      className={cn("block size-[5px] shrink-0 rounded-full bg-warning", className)}
    />
  );
}
