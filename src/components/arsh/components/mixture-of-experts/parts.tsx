import type { KeyboardEvent } from "react";
import { TriangleAlert } from "lucide-react";
import { RollingNumber } from "./number";
import type { MixtureOfExpertsExpert, PlannedRoute } from "./types";

export interface StageProps {
  experts: MixtureOfExpertsExpert[];
  route: PlannedRoute;
  previous: PlannedRoute | null;
  loads: number[];
  capacity: number;
  /** 0..1 progress through the current token; 1 when landed/inspected. */
  phase: number;
  /** Clock stopped (inspect/pause): packets hide, phase stays put. */
  frozen: boolean;
  /** Token has reached its experts: tiles lit, counters include it. */
  landed: boolean;
  narrow: boolean;
  width: number;
  rtl: boolean;
  expertTab: number;
  onExpertHover: (index: number | null) => void;
  onExpertFocus: (index: number) => void;
  onExpertKey: (event: KeyboardEvent, index: number) => void;
  onExpertPress: (index: number) => void;
}

export const FIRST = "var(--moe-first)";
export const SECOND = "var(--moe-second)";
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const ease = (v: number) => v * v * (3 - 2 * v);

export function choiceColor(route: PlannedRoute, expert: number): string | null {
  const rank = route.active.indexOf(expert);
  if (rank === 0) return FIRST;
  if (rank === 1) return SECOND;
  return null;
}

export function Chip({
  text,
  dots,
  muted = false,
}: {
  text: string;
  dots?: (string | null)[];
  muted?: boolean;
}) {
  return (
    <span
      className={`inline-flex h-7 items-center gap-1.5 rounded-[9px] border border-border-subtle bg-surface px-2.5 text-[13px] font-medium ${
        muted ? "text-secondary" : "text-foreground"
      }`}
    >
      {dots && (
        <span className="flex gap-0.5" aria-hidden>
          {dots.map((color, i) =>
            color ? (
              <i key={i} className="size-1.5 rounded-full" style={{ background: color }} />
            ) : null,
          )}
        </span>
      )}
      <bdi dir="ltr">{text}</bdi>
    </span>
  );
}

export function ExpertTile({
  expert,
  i,
  style,
  narrowTile,
  route,
  loads,
  capacity,
  lit,
  tabbable,
  onHover,
  onFocus,
  onKey,
  onPress,
}: {
  expert: MixtureOfExpertsExpert;
  i: number;
  style: object;
  narrowTile: boolean;
  route: PlannedRoute;
  loads: number[];
  capacity: number;
  lit: boolean;
  tabbable: boolean;
  onHover: (index: number | null) => void;
  onFocus: (index: number) => void;
  onKey: (event: KeyboardEvent, index: number) => void;
  onPress: (index: number) => void;
}) {
    const color = lit ? choiceColor(route, i) : null;
    const dropped = lit && route.dropped.includes(i);
    const load = loads[i] ?? 0;
    const fill = capacity === Infinity ? 0 : Math.min(1, load / capacity);
    const role = route.active[0] === i
      ? `, first choice for ${route.token}`
      : route.active[1] === i
        ? `, second choice for ${route.token}`
        : dropped
          ? `, skipped for ${route.token}`
          : "";
    const cap = load >= capacity ? ", at capacity" : "";
    return (
      <button
        key={expert.name}
        type="button"
        data-expert={i}
        tabIndex={tabbable ? 0 : -1}
        aria-label={`${expert.name} expert, ${load} token${load === 1 ? "" : "s"}${cap}${role}`}
        onMouseEnter={() => onHover(i)}
        onMouseLeave={() => onHover(null)}
        onFocus={() => onFocus(i)}
        onKeyDown={(e) => onKey(e, i)}
        onClick={() => onPress(i)}
        className={`absolute overflow-hidden rounded-[10px] border bg-surface text-start transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)] ${
          dropped ? "border-dashed" : ""
        }`}
        style={{
          ...style,
          borderColor: dropped
            ? "var(--warning)"
            : color
              ? color
              : "var(--border-subtle)",
          background: color
            ? `color-mix(in oklab, ${color} 9%, var(--surface))`
            : "var(--surface)",
        }}
      >
        {narrowTile ? (
          <span className="flex h-full flex-col items-center justify-center gap-1.5">
            <span style={{ color: dropped ? "var(--warning)" : (color ?? "var(--text-muted)") }}>
              {dropped ? <TriangleAlert size={14} strokeWidth={1.5} aria-hidden /> : (expert.icon ?? expert.name[0])}
            </span>
            <RollingNumber value={load} className="text-xs text-muted" />
          </span>
        ) : (
          <span className="flex h-full items-center gap-2 px-2.5">
            <span style={{ color: dropped ? "var(--warning)" : (color ?? "var(--text-muted)") }}>
              {dropped ? <TriangleAlert size={14} strokeWidth={1.5} aria-hidden /> : (expert.icon ?? expert.name[0])}
            </span>
            <bdi dir="ltr" className="flex-1 truncate text-[13px] text-foreground">
              {expert.name}
            </bdi>
            <RollingNumber value={load} className="text-xs text-muted" />
          </span>
        )}
        <span
          aria-hidden
          className="absolute bottom-0 start-0 h-0.5 transition-all duration-500"
          style={{
            width: `${fill * 100}%`,
            background: color ?? "color-mix(in oklab, var(--text-muted) 28%, transparent)",
          }}
        />
      </button>
    );
  }
