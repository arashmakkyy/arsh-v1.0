import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { SLOT_COLORS, TOOLTIP_WIDTH, type Point } from "./geometry";
import type { RadarAxis, RadarSeries } from "./types";

export function formatDefault(value: number): string {
  return Number.isInteger(value) ? String(value) : String(Math.round(value * 10) / 10);
}

interface LegendProps {
  series: RadarSeries[];
  focusSlot: number | null;
  onHover: (slot: number | null) => void;
  onPin: (slot: number) => void;
}

export function RadarLegend({ series, focusSlot, onHover, onPin }: LegendProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-1 gap-y-0.5">
      {series.map((profile, slot) => (
        <button
          key={profile.key}
          type="button"
          aria-pressed={focusSlot === slot}
          onMouseEnter={() => onHover(slot)}
          onMouseLeave={() => onHover(null)}
          onFocus={() => onHover(slot)}
          onBlur={() => onHover(null)}
          onClick={() => onPin(slot)}
          className={`flex h-8 cursor-pointer items-center gap-2 rounded-full px-2.5 text-[13px] leading-[1.45] transition-[color,opacity] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent @max-[480px]:h-11 ${
            focusSlot !== null && focusSlot !== slot
              ? "text-muted opacity-60"
              : "text-secondary hover:text-foreground"
          }`}
        >
          <span
            aria-hidden="true"
            className="h-[3px] w-3.5 shrink-0 rounded-[2px]"
            style={{ background: SLOT_COLORS[slot] }}
          />
          <bdi dir="auto">{profile.label}</bdi>
        </button>
      ))}
    </div>
  );
}

interface TooltipProps {
  axis: RadarAxis;
  series: RadarSeries[];
  format: (value: number, axis: RadarAxis) => string;
  pos: Point;
}

export function RadarTooltip({ axis, series, format, pos }: TooltipProps) {
  const reduced = useReducedMotion();
  const rows = series
    .map((profile, slot) => ({
      profile,
      slot,
      value: profile.values[axis.key] ?? 0,
    }))
    .sort((a, b) => b.value - a.value);
  const leader = rows[0]?.value ?? 0;
  return (
    <motion.div
      aria-hidden="true"
      initial={false}
      animate={{ x: pos.x, y: pos.y, opacity: 1 }}
      transition={pickTransition(reduced, motionTokens.spring.responsive)}
      className="pointer-events-none absolute z-10 flex flex-col gap-1.5 rounded-[14px] border border-border bg-surface px-3 py-2.5 shadow-[0_16px_36px_-10px_oklch(0_0_0/0.16),0_2px_6px_-2px_oklch(0_0_0/0.05)]"
      style={{ left: 0, top: 0, width: TOOLTIP_WIDTH }}
    >
      <p className="text-xs leading-[1.45] text-secondary">
        <bdi dir="auto">{axis.label}</bdi>
      </p>
      {rows.map(({ profile, slot, value }) => (
        <p
          key={profile.key}
          className="grid grid-cols-[10px_1fr_auto_31px] items-center gap-2 text-[13px] leading-[1.3]"
        >
          <span
            className="h-[3px] w-2.5 rounded-[2px]"
            style={{ background: SLOT_COLORS[slot] }}
          />
          <span className="truncate text-secondary">
            <bdi dir="auto">{profile.label}</bdi>
          </span>
          <span className="font-medium tabular-nums text-foreground">
            <bdi dir="ltr">{format(value, axis)}</bdi>
          </span>
          <span className="text-end text-xs leading-[1.3] tabular-nums text-muted">
            {value < leader ? (
              <bdi dir="ltr">−{format(leader - value, axis)}</bdi>
            ) : null}
          </span>
        </p>
      ))}
    </motion.div>
  );
}

interface SrDataProps {
  label: string;
  axes: RadarAxis[];
  series: RadarSeries[];
  measureLabel: string;
  format: (value: number, axis: RadarAxis) => string;
}

export function RadarSrData({ label, axes, series, measureLabel, format }: SrDataProps) {
  const names = series.map((s) => s.label).join(" and ");
  const summary = series
    .map(
      (profile) =>
        `${profile.label}: ${axes
          .map((axis) => `${axis.label} ${format(profile.values[axis.key] ?? 0, axis)}`)
          .join(", ")}.`,
    )
    .join(" ");
  return (
    <>
      <p className="sr-only">{`${label}, ${names}. ${summary}`}</p>
      <table className="sr-only">
        <caption>{`${label}, ${names}`}</caption>
        <thead>
          <tr>
            <th scope="col">{measureLabel}</th>
            {series.map((profile) => (
              <th key={profile.key} scope="col">
                {profile.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {axes.map((axis) => (
            <tr key={axis.key}>
              <th scope="row">{axis.label}</th>
              {series.map((profile) => (
                <td key={profile.key}>{format(profile.values[axis.key] ?? 0, axis)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
