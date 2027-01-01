import { motion } from "motion/react";
import { cn } from "./cn";
import { formatMoney, PERIODS, type WalletCardLabels, type WalletPeriod } from "./data";
import { motionTokens, pickTransition } from "./motion";

interface ChartProps {
  period: WalletPeriod;
  balanceCents: number;
  scrub: number | null;
  onScrub: (index: number | null) => void;
  onPeriod: (period: WalletPeriod) => void;
  labels: WalletCardLabels;
  reduced: boolean;
}

export function BalanceChart({ period, balanceCents, scrub, onScrub, onPeriod, labels, reduced }: ChartProps) {
  const spec = PERIODS.find((p) => p.id === period) ?? PERIODS[1]!;
  const { fractions } = spec;
  const min = Math.min(...fractions);
  const max = Math.max(...fractions);
  const points = fractions.map((f, i) => {
    const x = (i / (fractions.length - 1)) * 560;
    const y = 104 - ((f - min) / (max - min)) * 88;
    return { x, y, f };
  });
  const line = points.map((p) => `${p.x},${p.y}`).join(" ");
  const area = `0,120 ${line} 560,120`;
  const active = scrub === null ? null : points[scrub];
  const nearest = (clientX: number, rect: DOMRect) => {
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return Math.round(ratio * (fractions.length - 1));
  };

  return (
    <>
      <div
        className="relative mt-6 h-[112px] @max-[420px]:h-[100px]"
        onPointerMove={(e) => {
          if (e.pointerType === "mouse") onScrub(nearest(e.clientX, e.currentTarget.getBoundingClientRect()));
        }}
        onPointerLeave={() => onScrub(null)}
      >
        <svg viewBox="0 0 560 120" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
          <path
            d="M0 30H560 M0 70H560 M0 110H560"
            fill="none"
            stroke="var(--border-subtle)"
            strokeWidth={1}
            strokeDasharray="3 5"
            vectorEffect="non-scaling-stroke"
          />
          <polygon points={area} fill="var(--wc-accent)" opacity={0.08} />
          <polyline
            points={line}
            fill="none"
            stroke="var(--wc-accent)"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {active ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-[var(--wc-accent)] shadow-[0_0_0_1px_var(--border)]"
            style={{ left: `${(active.x / 560) * 100}%`, top: `${(active.y / 120) * 100}%` }}
          />
        ) : null}
        <input
          type="range"
          min={0}
          max={fractions.length - 1}
          step={1}
          value={scrub ?? fractions.length - 1}
          aria-label={labels.exploreHistory}
          aria-valuetext={formatMoney(Math.round(balanceCents * (active?.f ?? 1)))}
          onChange={(e) => onScrub(Number(e.target.value))}
          onBlur={() => onScrub(null)}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </div>
      <div className="mt-2 flex h-11 items-center justify-between gap-2">
        <span className="text-[13px] leading-[18.85px] text-[var(--wc-muted)]">
          <bdi dir="ltr">{spec.caption}</bdi>
        </span>
        <div
          role="group"
          aria-label={labels.historyPeriod}
          className="rounded-[14px] border border-border bg-surface-muted p-[2px]"
        >
          <div className="flex gap-[2px] rounded-[14px] p-[3px]">
            {PERIODS.map((p) => {
              const selected = p.id === period;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onPeriod(p.id)}
                  className={cn(
                    "relative h-8 rounded-[10px] px-3 py-[3px] text-[13px] leading-[18.85px] font-medium tracking-[-0.07px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--wc-accent)]",
                    selected ? "text-[var(--wc-accent)]" : "text-[var(--wc-muted)] hover:text-foreground",
                  )}
                >
                  {selected ? (
                    <motion.span
                      layoutId="wallet-period"
                      transition={pickTransition(reduced, motionTokens.spring.responsive)}
                      className="absolute inset-0 rounded-[10px] border border-border bg-surface"
                    />
                  ) : null}
                  <span className="relative">
                    <bdi dir="ltr">{p.id}</bdi>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
