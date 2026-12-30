import { Pause, Play, RotateCcw } from "lucide-react";
import { motion } from "motion/react";
import { ACCENT } from "./chart";
import type { ConnectedScatterLabels, ScatterSeries } from "./types";
export function Segmented({
  series,
  activeId,
  onChange,
}: {
  series: ScatterSeries[];
  activeId: string;
  onChange: (id: string) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Channel"
      className="flex shrink-0 gap-[2px] rounded-[14px] border border-border bg-surface-muted p-[3px]"
      onKeyDown={(e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const i = series.findIndex((s) => s.id === activeId);
        const dir =
          (e.key === "ArrowRight" ? 1 : -1) *
          (document.dir === "rtl" ? -1 : 1);
        const next = series[(i + dir + series.length) % series.length];
        if (next) onChange(next.id);
      }}
    >
      {series.map((s) => {
        const active = s.id === activeId;
        return (
          <button
            key={s.id}
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(s.id)}
            className="relative h-[30px] rounded-[10px] px-3 text-[13px] leading-[18.85px] font-medium tracking-[-0.065px] whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
            style={{ color: active ? ACCENT : "var(--text-muted)" }}
          >
            {active && (
              <motion.span
                layoutId="connected-scatter-seg"
                className="absolute inset-0 rounded-[10px] border border-border bg-surface"
                transition={{ type: "spring", stiffness: 500, damping: 40 }}
              />
            )}
            <span className="relative">
              <bdi dir="ltr">{s.name}</bdi>
            </span>
          </button>
        );
      })}
    </div>
  );
}
export interface StatCell {
  label: string;
  value: string;
  sub?: string;
  badge?: { text: string; above: boolean };
}
export function Stats({ cells }: { cells: StatCell[] }) {
  return (
    <dl className="grid grid-cols-2 @min-[720px]:h-[97.14px] @min-[720px]:grid-cols-4">
      {cells.map((c, i) => (
        <div
          key={c.label}
          className={`grid content-start gap-1 px-2 py-[14px] @min-[720px]:px-4 ${
            i > 0 ? "border-s border-border-subtle" : ""
          } ${i === 2 ? "max-@min-[720px]:border-s-0" : ""}`}
        >
          <dt className="text-[12px] leading-[17.4px] font-medium tracking-[-0.065px] text-secondary">
            <bdi dir="ltr">{c.label}</bdi>
          </dt>
          <dd className="grid gap-1">
            <span className="text-[15px] leading-[21.75px] font-medium tracking-[-0.075px] text-foreground tabular-nums">
              <bdi dir="ltr">{c.value}</bdi>
            </span>
            {c.sub && (
              <span className="text-[12px] leading-[17.4px] tracking-[-0.065px] text-secondary tabular-nums">
                <bdi dir="ltr">{c.sub}</bdi>
              </span>
            )}
            {c.badge && (
              <span
                className="inline-flex h-[22px] w-fit items-center gap-1.5 rounded-full border px-2 text-[12px] leading-4 font-medium"
                style={{
                  color: c.badge.above
                    ? "light-dark(var(--tone-green), oklch(from var(--tone-green) calc(l + 0.0) c h))"
                    : "var(--danger)",
                  backgroundColor: c.badge.above
                    ? "color-mix(in oklab, var(--tone-green) 8%, var(--surface))"
                    : "color-mix(in oklab, var(--danger) 8%, var(--surface))",
                  borderColor: c.badge.above
                    ? "color-mix(in oklab, var(--tone-green) 22%, var(--surface))"
                    : "color-mix(in oklab, var(--danger) 22%, var(--surface))",
                }}
              >
                <bdi dir="ltr">{c.badge.text}</bdi>
              </span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
export function Legend({
  seriesName,
  xName,
  targetRatio,
  labels,
}: {
  seriesName: string;
  xName: string;
  targetRatio: number;
  labels: ConnectedScatterLabels;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] leading-[17.4px] tracking-[-0.065px] text-secondary">
      <span className="inline-flex items-center gap-2">
        <span
          aria-hidden="true"
          className="h-[2.25px] w-4 rounded-full"
          style={{ backgroundColor: ACCENT }}
        />
        <bdi dir="ltr">{`${seriesName}, ${labels.inTimeOrder}`}</bdi>
      </span>
      <span className="inline-flex items-center gap-2">
        <span
          aria-hidden="true"
          className="w-4 border-t-[1.25px] border-dashed border-[var(--text-muted)]"
        />
        <bdi dir="ltr">{`${xName === "CAC" ? "LTV" : "Y"} = ${targetRatio}x ${xName}`}</bdi>
      </span>
      <span className="inline-flex items-center gap-2">
        <span
          aria-hidden="true"
          className="size-3 rounded-[3px] border"
          style={{
            backgroundColor:
              "color-mix(in oklab, var(--tone-green) 10%, var(--surface))",
            borderColor:
              "color-mix(in oklab, var(--tone-green) 30%, var(--surface))",
          }}
        />
        <bdi dir="ltr">{labels.healthyZone}</bdi>
      </span>
    </div>
  );
}
export function PlayButton({
  playing,
  atEnd,
  labels,
  onClick,
}: {
  playing: boolean;
  atEnd: boolean;
  labels: ConnectedScatterLabels;
  onClick: () => void;
}) {
  const Icon = playing ? Pause : atEnd ? RotateCcw : Play;
  const text = playing ? labels.pause : atEnd ? labels.replay : labels.play;
  return (
    <button
      onClick={onClick}
      aria-label={text}
      className="flex h-[38px] w-[104px] shrink-0 items-center justify-center gap-2 rounded-[14px] border border-border bg-surface text-[13px] leading-[18.85px] font-medium tracking-[-0.065px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
    >
      <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
      <bdi dir="ltr">{text}</bdi>
    </button>
  );
}
