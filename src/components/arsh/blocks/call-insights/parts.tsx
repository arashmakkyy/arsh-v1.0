import type { ReactNode } from "react";
import { Check, DollarSign, MessageSquareWarning, Swords, TriangleAlert } from "lucide-react";
import { cn } from "./cn";
import type { MomentType, RiskLevel } from "./types";

/** Glossy portrait orb standing in for a speaker photo, keyed by tone token. */
export function Orb({ tone, size = 24, className }: { tone: string; size?: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("relative inline-block shrink-0 overflow-hidden rounded-full", className)}
      style={{
        width: size,
        height: size,
        background: [
          `radial-gradient(circle at 30% 24%, oklch(from var(${tone}) 0.96 0.03 h) 0%, transparent 50%)`,
          `radial-gradient(circle at 82% 90%, oklch(from var(${tone}) 0.64 0.115 calc(h + 30)) 0%, transparent 60%)`,
          `radial-gradient(circle at 18% 84%, oklch(from var(${tone}) 0.79 0.07 calc(h - 28)) 0%, transparent 56%)`,
          `radial-gradient(circle at 50% 40%, oklch(from var(${tone}) 0.87 0.055 h) 0%, oklch(from var(${tone}) 0.72 0.095 h) 78%)`,
        ].join(", "),
        boxShadow:
          "inset 0 1px 1px oklch(100% 0 0 / 0.7), inset 0 -2px 4px oklch(0% 0 0 / 0.08)",
      }}
    />
  );
}

const RISK: Record<RiskLevel, { label: string; tone: string; Icon: typeof Check }> = {
  high: { label: "High risk", tone: "--tone-rose", Icon: TriangleAlert },
  medium: { label: "Medium risk", tone: "--tone-amber", Icon: TriangleAlert },
  low: { label: "Low risk", tone: "--tone-green", Icon: Check },
};

export function RiskChip({ risk }: { risk: RiskLevel }) {
  const { label, tone, Icon } = RISK[risk];
  return (
    <span
      className="inline-flex h-6 min-w-[108px] items-center justify-center gap-1.5 rounded-full border px-2 text-xs font-medium whitespace-nowrap"
      style={{
        color: `oklch(from var(${tone}) l c calc(h + 15))`,
        background: `color-mix(in oklab, var(${tone}) 8%, var(--surface))`,
        borderColor: `color-mix(in oklab, var(${tone}) 24%, var(--surface))`,
      }}
    >
      <Icon size={14} aria-hidden="true" />
      <bdi dir="ltr">{label}</bdi>
    </span>
  );
}

export function SectionHead({ title, meta }: { title: ReactNode; meta?: ReactNode }) {
  return (
    <div className="flex h-7 items-center justify-between gap-3">
      <h3 className="flex items-center gap-2 text-[13px] leading-[14.3px] font-medium text-foreground">
        {title}
      </h3>
      {meta ? <div className="text-xs text-muted tabular-nums">{meta}</div> : null}
    </div>
  );
}

export const MOMENT_META: Record<MomentType, { label: string; Icon: typeof DollarSign }> = {
  pricing: { label: "Pricing", Icon: DollarSign },
  competitor: { label: "Competitor", Icon: Swords },
  objection: { label: "Objection", Icon: MessageSquareWarning },
};
