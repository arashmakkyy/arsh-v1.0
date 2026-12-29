import { GitCommitHorizontal, Image as ImageIcon, MessageSquare, Rocket, ShieldCheck, UserPlus } from "lucide-react";
import type { ActivityType } from "./types";
import { cn } from "./cn";

/** Iridescent generated avatar orb: deep saturated body, blurred hue pools, rim + gloss. */
export function Orb({ hue, size = 32, className }: { hue: number; size?: number; className?: string }) {
  const id = `orb-${hue}-${size}`;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={cn("shrink-0 rounded-full", className)} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-body`} cx="35%" cy="30%" r="85%">
          <stop offset="0%" stopColor={`oklch(0.88 0.07 ${hue})`} />
          <stop offset="45%" stopColor={`oklch(0.68 0.15 ${hue})`} />
          <stop offset="100%" stopColor={`oklch(0.42 0.16 ${(hue + 40) % 360})`} />
        </radialGradient>
        <filter id={`${id}-blur`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
        <clipPath id={`${id}-clip`}><circle cx="16" cy="16" r="16" /></clipPath>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <circle cx="16" cy="16" r="16" fill={`url(#${id}-body)`} />
        <g filter={`url(#${id}-blur)`}>
          <ellipse cx="22" cy="24" rx="11" ry="8" fill={`oklch(0.55 0.18 ${(hue + 90) % 360} / 0.75)`} />
          <ellipse cx="8" cy="25" rx="9" ry="7" fill={`oklch(0.62 0.14 ${(hue + 300) % 360} / 0.7)`} />
          <ellipse cx="24" cy="8" rx="8" ry="6" fill={`oklch(0.8 0.1 ${(hue + 160) % 360} / 0.65)`} />
        </g>
        <ellipse cx="11" cy="9" rx="7" ry="4.5" fill="oklch(1 0 0 / 0.55)" transform="rotate(-24 11 9)" />
        <path d="M4 24a14 14 0 0 0 24 0" fill="none" stroke="oklch(1 0 0 / 0.5)" strokeWidth="1.6" />
      </g>
      <circle cx="16" cy="16" r="15.5" fill="none" stroke="oklch(0.3 0.05 260 / 0.18)" />
    </svg>
  );
}

const BADGE: Record<ActivityType, { Icon: typeof Rocket; className: string }> = {
  comment: { Icon: MessageSquare, className: "text-secondary" },
  deploy: { Icon: Rocket, className: "text-success" },
  change: { Icon: GitCommitHorizontal, className: "text-secondary" },
  file: { Icon: ImageIcon, className: "text-secondary" },
  people: { Icon: UserPlus, className: "text-secondary" },
};

export function Avatar({ hue, type, failed }: { hue: number; type: ActivityType; failed?: boolean }) {
  const { Icon, className } = type === "people" && failed ? { Icon: ShieldCheck, className: "text-secondary" } : BADGE[type];
  return (
    <span className="relative block size-8 shrink-0">
      <Orb hue={hue} size={32} />
      <span className={cn("absolute -end-[3px] -bottom-[3px] grid size-[17px] place-items-center rounded-full bg-surface shadow-[0_0_0_1px_var(--border-subtle)]", failed && type === "deploy" ? "text-danger" : className)}>
        <Icon size={11} strokeWidth={1.5} aria-hidden="true" />
      </span>
    </span>
  );
}
