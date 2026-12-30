import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Database, Globe, Smartphone } from "lucide-react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";

/**
 * Orb art per person, pinned to the sample cast:
 * [base, mass, pool, lightness, streak, band] hues/offset. The mass is the
 * saturated deep pool on the inline-end side, the pool is the contrasting
 * iridescent wash at the lower inline-start, the streak is the secondary
 * hue sweeping the lower half, and the band is the vertical inline-end
 * stripe (magenta/violet/peach) seen in the reference orbs.
 */
const ORB_ART: Record<string, readonly [number, number, number, number, number, number]> = {
  "Daniel Kim": [232, 268, 202, 0.13, 205, 258],
  "Marcus Johnson": [122, 152, 96, 0.3, 178, 168],
  "Olivia Bennett": [286, 304, 225, 0.2, 250, 300],
  "Jasmine Brooks": [322, 338, 195, 0.22, 188, 332],
  "Emma Collins": [248, 262, 52, 0.17, 205, 42],
  "Nathan Cole": [312, 332, 285, 0.17, 300, 300],
  "Mateo Alvarez": [196, 218, 158, 0.08, 190, 240],
};

function orbArt(name: string): readonly [number, number, number, number, number, number] {
  const known = ORB_ART[name];
  if (known) return known;
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) % 360;
  return [hash, (hash + 26) % 360, (hash + 110) % 360, 0.08, (hash + 150) % 360, (hash + 40) % 360];
}

/**
 * Glossy iridescent avatar orb: saturated multi-hue pools, a small white
 * specular crescent and a dark rim. Identical in both themes, like a
 * photographic avatar.
 */
export function AvatarOrb({ name, size = 22 }: { name: string; size?: number }) {
  const [base, mass, pool, dl, streak, band] = orbArt(name);
  const L = (v: number) => Math.min(0.97, v + dl).toFixed(3);
  const background = [
    `radial-gradient(circle at 30% 16%, oklch(1 0 0 / 0.95) 0 5%, oklch(1 0 0 / 0.35) 16%, oklch(1 0 0 / 0) 34%)`,
    `radial-gradient(ellipse 76% 44% at 50% 97%, oklch(${L(0.74)} 0.11 ${streak} / 0.75) 0 24%, oklch(${L(0.78)} 0.1 ${streak} / 0) 64%)`,
    `radial-gradient(ellipse 82% 44% at 42% 64%, oklch(${L(0.72)} 0.12 ${streak} / 0.28) 0 34%, oklch(${L(0.76)} 0.11 ${streak} / 0) 70%)`,
    `linear-gradient(96deg, oklch(${L(0.5)} 0.16 ${band} / 0) 66%, oklch(${L(0.5)} 0.16 ${band} / 0.8) 84%, oklch(${L(0.44)} 0.17 ${band}) 100%)`,
    `radial-gradient(circle at 80% 66%, oklch(${L(0.52)} 0.16 ${mass}) 0 24%, oklch(${L(0.6)} 0.15 ${mass} / 0.65) 46%, oklch(${L(0.6)} 0.15 ${mass} / 0) 70%)`,
    `radial-gradient(circle at 18% 84%, oklch(${L(0.72)} 0.14 ${pool}) 0 26%, oklch(${L(0.76)} 0.12 ${pool} / 0) 64%)`,
    `radial-gradient(circle at 22% 26%, oklch(${L(0.82)} 0.09 ${pool}) 0 18%, oklch(${L(0.82)} 0.09 ${pool} / 0) 52%)`,
    `linear-gradient(140deg, oklch(${L(0.84)} 0.09 ${base}), oklch(${L(0.64)} 0.14 ${base}))`,
  ].join(", ");
  return (
    <span
      role="img"
      aria-label={name}
      className="relative grid shrink-0 place-items-center overflow-hidden rounded-full border border-border text-[10px] leading-[14px] font-medium text-foreground dark:border-[oklch(1_0_0/0.1)]"
      style={{ width: size, height: size, background }}
    >
      <span
        aria-hidden
        className="absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_oklch(0.28_0.1_270/0.42),inset_-3px_-4px_7px_oklch(0.26_0.12_270/0.45),inset_2px_3px_5px_oklch(1_0_0/0.35)]"
      />
    </span>
  );
}

export function TeamIcon({ teamId, className }: { teamId: string; className?: string }) {
  const Icon = teamId === "mobile" ? Smartphone : teamId === "platform" ? Database : Globe;
  return <Icon aria-hidden strokeWidth={1.5} className={cn("size-3.5 shrink-0", className)} />;
}

/** Rolling digit counter: each digit swaps with a short vertical roll. */
export function DigitCounter({ value }: { value: number }) {
  const reduced = useReducedMotion();
  const digits = String(value).split("");
  return (
    <span className="relative flex font-medium text-foreground tabular-nums">
      <span className="sr-only">{value}</span>
      {digits.map((digit, i) => (
        <span key={i} aria-hidden className="relative block h-[16.8px] w-2">
          <AnimatePresence initial={false}>
            <motion.span
              key={digit}
              className="absolute inset-0 block"
              initial={reduced ? { opacity: 0 } : { y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { y: -12, opacity: 0 }}
              transition={pickTransition(reduced, motionTokens.spring.smooth)}
            >
              {digit}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

/** Shimmering label used while a report is being read. */
export function Shimmer({ children, className }: { children: string; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      className={cn("inline-block max-w-full bg-clip-text whitespace-nowrap text-transparent", className)}
      style={{
        backgroundImage:
          "linear-gradient(90deg, var(--text-secondary) 0%, color-mix(in oklab, var(--foreground) 55%, var(--text-secondary)) 50%, var(--text-secondary) 100%)",
        backgroundSize: "200% 100%",
      }}
      animate={reduced ? undefined : { backgroundPosition: ["120% 0%", "-80% 0%"] }}
      transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
    >
      {children}
    </motion.span>
  );
}

/** Latin sample copy kept in reading order inside an RTL mirror. */
export function Latin({ children, className }: { children: string; className?: string }) {
  return (
    <bdi dir="ltr" className={cn("inline-block max-w-full truncate align-bottom", className)}>
      {children}
    </bdi>
  );
}
