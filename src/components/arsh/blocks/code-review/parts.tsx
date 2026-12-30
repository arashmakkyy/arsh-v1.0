import type { Person } from "./types";
import { cn } from "./cn";

const TONES: Record<string, string> = {
  sky: "var(--tone-sky)", green: "var(--tone-green)", amber: "var(--tone-amber)",
  violet: "var(--tone-violet)", rose: "var(--tone-rose)", teal: "var(--tone-teal)",
  orchid: "var(--tone-orchid)",
  // Peach portrait tone (rose hue shifted toward amber): soft peach in light
  // mode; the dark pin below deepens it so it never reads brown or washed out.
  peach: "oklch(0.66 0.14 28)",
};

/** Glossy portrait orb standing in for a person's photo. */
export function Orb({ person, size = 22, className }: { person: Person; size?: number; className?: string }) {
  const raw = TONES[person.tone ?? "sky"] ?? TONES.sky;
  // Tone tokens lighten in dark mode; pin lightness in dark only so orbs stay
  // saturated glossy there without darkening their light-mode hue.
  const tone = `light-dark(${raw}, oklch(from ${raw} min(l,0.55) calc(c*0.92) h))`;
  return (
    <span
      aria-hidden
      title={person.name}
      className={cn("relative inline-block shrink-0 overflow-hidden rounded-full ring-1 ring-black/5", className)}
      style={{
        width: size, height: size,
        background: `radial-gradient(circle at 32% 26%, color-mix(in oklab, ${tone} 32%, white) 0%, color-mix(in oklab, ${tone} 78%, white) 38%, ${tone} 72%, color-mix(in oklab, ${tone} 72%, black) 100%)`,
      }}
    >
      <span className="absolute inset-x-[18%] top-[7%] h-[38%] rounded-full bg-white/55 blur-[2px]" />
      <span className="absolute inset-x-0 bottom-0 h-[42%] bg-[radial-gradient(ellipse_at_50%_115%,rgba(0,0,0,0.28),transparent_70%)]" />
    </span>
  );
}

export const primaryBtn =
  "inline-flex h-[38px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[14px] px-4 text-[13px] leading-[18.85px] font-medium text-[var(--control-thumb)] outline-none transition-[filter,opacity] hover:brightness-105 focus-visible:ring-2 focus-visible:ring-accent/50 disabled:cursor-default disabled:opacity-70 " +
  "bg-[light-dark(var(--accent),oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h))]";

export const ghostBtn =
  "inline-flex h-[34px] cursor-pointer items-center rounded-xl px-3 text-[13px] leading-[18.85px] font-medium text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50";
