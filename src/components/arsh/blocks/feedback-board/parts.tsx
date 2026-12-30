import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Calendar, Check, Clock, Loader } from "lucide-react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import type { FeedbackAuthor, FeedbackStatus } from "./types";

export const ACCENT_BG =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(l + 0.05, 0.63)) c h))";
export const ACCENT_TEXT =
  "light-dark(var(--accent), oklch(from var(--accent) calc(l + 0.17) calc(c - 0.01) h))";
export const ACCENT_TINT = `light-dark(color-mix(in oklab, var(--accent) 8%, var(--surface)), color-mix(in oklab, ${ACCENT_BG} 16%, var(--surface)))`;
export const ACCENT_RING = `inset 0 0 0 1px color-mix(in oklab, ${ACCENT_BG} 20%, transparent)`;

export const primaryBtn =
  "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-[13px] px-3 text-[13px] leading-[18.85px] text-white transition-[filter,opacity] hover:brightness-[1.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)] disabled:pointer-events-none disabled:opacity-50";

/** Count whose changed digits roll up on a vote and down on an unvote. */
export function RollNumber({
  value,
  className,
  height = 18.2,
}: {
  value: number;
  className?: string;
  height?: number;
}) {
  const reduced = useReducedMotion();
  const prev = useRef(value);
  const dir = value >= prev.current ? 1 : -1;
  useEffect(() => {
    prev.current = value;
  }, [value]);
  const chars = [...value.toLocaleString("en-US")];
  return (
    <span
      dir="ltr"
      aria-hidden="true"
      className={cn("inline-flex items-start overflow-hidden tabular-nums", className)}
      style={{ height, lineHeight: `${height}px` }}
    >
      {chars.map((ch, i) => (
        <span key={chars.length - i} className="relative inline-block" style={{ height }}>
          <motion.span
            key={ch}
            className="block"
            style={{ height }}
            initial={reduced ? false : { y: dir > 0 ? "100%" : "-100%", opacity: 0.4 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={pickTransition(reduced, {
              duration: 0.32,
              ease: motionTokens.ease.standard,
            })}
          >
            {ch}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export const STATUS_META: Record<
  FeedbackStatus,
  { name: string; Icon: typeof Check; tone: string }
> = {
  review: {
    name: "Under review",
    Icon: Clock,
    tone: "light-dark(oklch(from var(--text-secondary) calc(l - 0.02) c h), var(--text-secondary))",
  },
  planned: {
    name: "Planned",
    Icon: Calendar,
    tone: "light-dark(oklch(from var(--tone-amber) calc(l + 0.02) calc(c + 0.03) h), oklch(from var(--tone-amber) calc(l + 0.02) calc(c + 0.03) 78))",
  },
  progress: { name: "In progress", Icon: Loader, tone: ACCENT_TEXT },
  done: {
    name: "Complete",
    Icon: Check,
    tone: "light-dark(oklch(from var(--tone-green) calc(l + 0.02) calc(c + 0.045) 150), oklch(from var(--tone-green) calc(l - 0.01) calc(c + 0.035) 150))",
  },
};

export function StatusBadge({ status, name }: { status: FeedbackStatus; name: string }) {
  const { Icon, tone } = STATUS_META[status];
  return (
    <span
      className="inline-flex h-[22px] shrink-0 items-center gap-1.5 rounded-full border px-2 text-xs font-medium leading-4"
      style={{
        color: tone,
        backgroundColor: `light-dark(color-mix(in oklab, ${tone} 7%, var(--surface)), color-mix(in oklab, ${tone} 15%, var(--surface)))`,
        borderColor: `light-dark(color-mix(in oklab, ${tone} 20%, var(--surface)), color-mix(in oklab, ${tone} 32%, var(--surface)))`,
      }}
    >
      <Icon size={14} strokeWidth={1.5} aria-hidden="true" />
      <bdi dir="ltr">{name}</bdi>
    </span>
  );
}

export function TeamBadge() {
  return (
    <span
      className="inline-flex h-[22px] shrink-0 items-center rounded-full border px-2 text-xs font-medium leading-4"
      style={{
        color: ACCENT_TEXT,
        backgroundColor: `light-dark(color-mix(in oklab, ${ACCENT_TEXT} 7%, var(--surface)), color-mix(in oklab, ${ACCENT_TEXT} 15%, var(--surface)))`,
        borderColor: `light-dark(color-mix(in oklab, ${ACCENT_TEXT} 20%, var(--surface)), color-mix(in oklab, ${ACCENT_TEXT} 32%, var(--surface)))`,
      }}
    >
      Team
    </span>
  );
}

/**
 * Glossy author orb (the reference ships pale iridescent avatar images,
 * pixel-identical in both themes): multi-hue pools, white gloss crescent,
 * darker rim. Absolute lightness/chroma pinned to the reference samples;
 * hue rides the tone tokens, so light and dark render the same orb.
 */
const orb = (tone: string, l: number, c: number, dh = 0) =>
  `oklch(from var(${tone}) ${l} ${c} calc(h + ${dh}))`;
const ORB_GLOSS =
  "radial-gradient(circle at 30% 16%, color-mix(in oklab, var(--control-thumb) 95%, transparent) 0%, color-mix(in oklab, var(--control-thumb) 38%, transparent) 22%, transparent 46%)";
const crescent = (tone: string, l: number, c: number, dh = 0) =>
  `radial-gradient(ellipse 105% 56% at 50% 112%, ${orb(tone, l, c, dh)} 0 44%, transparent 84%)`;
const pool = (tone: string, l: number, c: number, dh = 0, at = "44% 44%") =>
  `radial-gradient(circle at ${at}, ${orb(tone, l, c, dh)} 0%, ${orb(tone, l - 0.07, c + 0.01, dh)} 56%, transparent 84%)`;
const base = (t1: string, l1: number, c1: number, dh1: number, t2: string, l2: number, c2: number, dh2: number) =>
  `linear-gradient(160deg, ${orb(t1, l1, c1, dh1)}, ${orb(t2, l2, c2, dh2)})`;
/** Saturated mass filling one side of the orb (Ava's deep-blue right half). */
const mass = (tone: string, l: number, c: number, dh = 0, at = "100% 48%") =>
  `radial-gradient(ellipse 74% 108% at ${at}, ${orb(tone, l, c, dh)} 0 44%, transparent 80%)`;
/** Diagonal iridescent streak sweeping across the upper corner. */
const streak = (tone: string, l: number, c: number, dh = 0) =>
  `linear-gradient(118deg, transparent 57%, ${orb(tone, l, c, dh)} 75%, ${orb(tone, l - 0.04, c + 0.02, dh)} 88%, transparent 99%)`;
/** Soft pale light band across the upper third. */
const band = (tone: string, l: number, c: number, dh = 0) =>
  `radial-gradient(ellipse 96% 40% at 50% 24%, ${orb(tone, l, c, dh)} 0 42%, transparent 80%)`;

const ORB_ART: Record<string, { layers: string[]; rim: string }> = {
  // Peach pool, mint streak sweeping the upper-right, mint crescent.
  "Chloe Nguyen": {
    layers: [ORB_GLOSS, streak("--tone-teal", 0.9, 0.08, -8),
      crescent("--tone-teal", 0.87, 0.11, -6),
      pool("--tone-rose", 0.79, 0.09, 28, "34% 46%"),
      base("--tone-rose", 0.89, 0.035, 30, "--tone-teal", 0.8, 0.05, -10)],
    rim: orb("--tone-rose", 0.62, 0.08, 24),
  },
  // Pale yellow-green pool, teal rim and crescent.
  "Marcus Johnson": {
    layers: [ORB_GLOSS, crescent("--tone-teal", 0.8, 0.11, 2),
      pool("--tone-green", 0.85, 0.13, -16),
      base("--tone-green", 0.88, 0.07, -6, "--tone-teal", 0.66, 0.11, 10)],
    rim: orb("--tone-teal", 0.55, 0.09),
  },
  // Cyan pool, deep blue right side and rim.
  "Mateo Alvarez": {
    layers: [ORB_GLOSS, crescent("--tone-sky", 0.72, 0.13, 18),
      pool("--tone-sky", 0.75, 0.12, -12, "40% 42%"),
      base("--tone-sky", 0.84, 0.07, -8, "--tone-sky", 0.5, 0.15, 22)],
    rim: orb("--tone-sky", 0.46, 0.12, 14),
  },
  // Pale mint-cyan left band, deep saturated-blue right half, cyan pool
  // bottom-left (reference right mass is royal blue, not pale cyan).
  "Ava Mitchell": {
    layers: [ORB_GLOSS, mass("--tone-sky", 0.5, 0.17, 26),
      crescent("--tone-sky", 0.76, 0.12, -14),
      pool("--tone-teal", 0.87, 0.065, -22, "28% 36%"),
      base("--tone-sky", 0.84, 0.055, -10, "--tone-sky", 0.55, 0.15, 22)],
    rim: orb("--tone-sky", 0.46, 0.13, 20),
  },
  // Pink pool over a lavender-blue crescent.
  "Jordan Reyes": {
    layers: [ORB_GLOSS, crescent("--tone-violet", 0.78, 0.08, -30),
      pool("--tone-orchid", 0.68, 0.16, 24, "48% 40%"),
      base("--tone-orchid", 0.86, 0.06, 10, "--tone-violet", 0.72, 0.1, -24)],
    rim: orb("--tone-orchid", 0.58, 0.13, 8),
  },
  // Pale amber pool (below the reference fold; same glossy family).
  "Emma Collins": {
    layers: [ORB_GLOSS, crescent("--tone-rose", 0.86, 0.06, 16),
      pool("--tone-amber", 0.86, 0.09, -6),
      base("--tone-amber", 0.9, 0.05, 0, "--tone-rose", 0.76, 0.08, 18)],
    rim: orb("--tone-amber", 0.62, 0.09),
  },
  // Pale lavender pool with a light band, over a pale cyan crescent.
  "Olivia Bennett": {
    layers: [ORB_GLOSS, band("--tone-violet", 0.84, 0.06, -12),
      crescent("--tone-sky", 0.8, 0.075, -18),
      pool("--tone-violet", 0.72, 0.13, -6),
      base("--tone-violet", 0.83, 0.06, -14, "--tone-violet", 0.66, 0.13, -2)],
    rim: orb("--tone-violet", 0.58, 0.11),
  },
};
const ORB_CYCLE = Object.values(ORB_ART);

/** Author face: the supplied avatar image, or a glossy pinned orb. */
export function Face({ author }: { author: FeedbackAuthor }) {
  const hash = [...author.name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const art = ORB_ART[author.name] ?? ORB_CYCLE[hash % ORB_CYCLE.length]!;
  return (
    <span className="relative inline-flex size-6 shrink-0 overflow-hidden rounded-full bg-surface-muted">
      {author.avatar ? (
        <img src={author.avatar} alt="" className="size-full object-cover" />
      ) : (
        <span
          aria-hidden="true"
          className="size-full rounded-full"
          style={{
            background: art.layers.join(","),
            boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${art.rim} 82%, transparent), inset -3px -4px 6px color-mix(in oklab, var(--foreground) 12%, transparent)`,
          }}
        />
      )}
    </span>
  );
}
