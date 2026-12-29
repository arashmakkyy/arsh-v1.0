import { motion, useReducedMotion } from "motion/react";
import { Check, CircleAlert, TriangleAlert } from "lucide-react";
import type { AccountHealthStatus } from "./types";

export const accentLift =
  "oklch(from var(--accent) calc(max(l, min(l + 0.08, 0.63))) c h)";

export function bandFor(score: number): { label: string; status: AccountHealthStatus } {
  if (score >= 80) return { label: "Healthy", status: "good" };
  if (score >= 60) return { label: "Needs attention", status: "watch" };
  return { label: "At risk", status: "risk" };
}

const statusMeta: Record<AccountHealthStatus, { label: string; tone: string; Icon: typeof Check }> = {
  good: { label: "Good", tone: "var(--tone-green)", Icon: Check },
  watch: { label: "Watch", tone: "var(--tone-amber)", Icon: CircleAlert },
  risk: { label: "At risk", tone: "oklch(from var(--tone-rose) l c calc(h + 15))", Icon: TriangleAlert },
};

export function StatusPill({ status, label }: { status: AccountHealthStatus; label?: string }) {
  const { label: fallback, tone, Icon } = statusMeta[status];
  return (
    <span
      className="inline-flex h-[22px] shrink-0 items-center gap-1 rounded-full px-2 text-xs leading-4 font-medium whitespace-nowrap"
      style={{
        color: `oklch(from ${tone} calc(l * 0.92) calc(c * 1.25) h)`,
        backgroundColor: `color-mix(in oklch, ${tone} 11%, transparent)`,
      }}
    >
      <Icon size={14} strokeWidth={1.5} aria-hidden="true" />
      <bdi dir="ltr">{label ?? fallback}</bdi>
    </span>
  );
}

export function Gauge({ score, label }: { score: number; label: string }) {
  const reduced = useReducedMotion();
  const r = 48;
  const arc = Math.PI * r;
  const shown = Math.max(0, Math.min(100, score));
  return (
    <div className="relative h-[60px] w-[112px] shrink-0" role="img" aria-label={label}>
      <svg viewBox="0 0 112 60" className="h-full w-full" aria-hidden="true">
        <path
          d="M 8 56 A 48 48 0 0 1 104 56"
          fill="none"
          stroke="color-mix(in oklch, var(--foreground) 9%, transparent)"
          strokeWidth={7}
          strokeLinecap="round"
        />
        <motion.path
          d="M 8 56 A 48 48 0 0 1 104 56"
          fill="none"
          stroke="var(--accent)"
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray={arc}
          initial={{ strokeDashoffset: reduced ? arc * (1 - shown / 100) : arc }}
          animate={{ strokeDashoffset: arc * (1 - shown / 100) }}
          transition={{ duration: reduced ? 0 : 0.56, ease: "easeOut" }}
          className="dark:[stroke:var(--ah-accent)]"
          style={{ ["--ah-accent" as string]: accentLift }}
        />
      </svg>
      <span className="absolute inset-x-0 bottom-0 text-center text-xl leading-7 font-medium tabular-nums">
        <bdi dir="ltr">{shown}</bdi>
      </span>
    </div>
  );
}

function sparkPath(trend: number[]): { d: string; last: [number, number] } {
  const min = Math.min(...trend);
  const max = Math.max(...trend);
  const span = max - min || 1;
  const pts = trend.map((v, i): [number, number] => [
    2 + (i / Math.max(1, trend.length - 1)) * 60,
    18 - ((v - min) / span) * 16,
  ]);
  return {
    d: pts.map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" "),
    last: pts[pts.length - 1] ?? [62, 10],
  };
}

export function Sparkline({ trend, index }: { trend: number[]; index: number }) {
  const reduced = useReducedMotion();
  if (trend.length < 2) return <span className="w-16 shrink-0" aria-hidden="true" />;
  const { d, last } = sparkPath(trend);
  return (
    <svg viewBox="0 0 64 20" className="h-5 w-16 shrink-0" aria-hidden="true">
      <motion.path
        d={d}
        fill="none"
        stroke="var(--accent)"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ d, pathLength: reduced ? 1 : 0 }}
        animate={{ pathLength: 1, d }}
        transition={{
          pathLength: { duration: reduced ? 0 : 0.5, delay: reduced ? 0 : index * 0.04, ease: "easeOut" },
          d: { duration: reduced ? 0 : 0.35, ease: "easeInOut" },
        }}
        className="dark:[stroke:var(--ah-accent)]"
        style={{ ["--ah-accent" as string]: accentLift }}
      />
      <motion.circle
        r={2.25}
        fill="var(--accent)"
        initial={false}
        animate={{ cx: last[0], cy: last[1] }}
        transition={{ duration: reduced ? 0 : 0.35, ease: "easeInOut" }}
        className="dark:[fill:var(--ah-accent)]"
        style={{ ["--ah-accent" as string]: accentLift }}
      />
    </svg>
  );
}

export function Segmented({
  options,
  value,
  onChange,
  label,
}: {
  options: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex h-[38px] shrink-0 items-center gap-0.5 rounded-[14px] bg-surface-muted p-1">
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.id)}
            onKeyDown={(e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
              e.preventDefault();
              const i = options.findIndex((o) => o.id === value);
              const nextIndex = (i + (e.key === "ArrowRight" ? 1 : -1) + options.length) % options.length;
              const next = options[nextIndex];
              if (!next) return;
              onChange(next.id);
              const group = e.currentTarget.parentElement;
              group?.querySelectorAll("button")[nextIndex]?.focus();
            }}
            className={`relative h-[30px] cursor-pointer rounded-[11px] px-2 text-[13px] leading-5 font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              selected
                ? "bg-[color-mix(in_oklch,var(--accent)_8%,var(--surface))] text-accent ring-1 ring-[color-mix(in_oklch,var(--accent)_28%,transparent)] dark:text-[oklch(from_var(--accent)_calc(max(l,min(l+0.14,0.72)))_c_h)]"
                : "text-muted hover:text-foreground"
            }`}
          >
            <bdi dir="ltr">{option.label}</bdi>
          </button>
        );
      })}
    </div>
  );
}
