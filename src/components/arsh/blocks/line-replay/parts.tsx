import { Pause, Play, RotateCcw } from "lucide-react";
import type { ReplayMoment, ReplaySpeed } from "./types";

export function Legend({ seriesLabel, baselineLabel, hasBaseline }: {
  seriesLabel: string;
  baselineLabel: string;
  hasBaseline: boolean;
}) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[12px] leading-[17.4px] text-secondary">
      <li className="flex h-6 items-center gap-2">
        <svg width="20" height="8" aria-hidden="true" className="shrink-0">
          <line x1="1" x2="19" y1="4" y2="4" style={{ stroke: "var(--lr-accent)" }} strokeWidth={2} strokeLinecap="round" />
        </svg>
        <bdi>{seriesLabel}</bdi>
      </li>
      {hasBaseline && (
        <li className="flex h-6 items-center gap-2">
          <svg width="20" height="8" aria-hidden="true" className="shrink-0">
            <line x1="1" x2="19" y1="4" y2="4" className="stroke-muted" strokeWidth={1.25} strokeDasharray="3 3" opacity={0.8} />
          </svg>
          <bdi>{baselineLabel}</bdi>
        </li>
      )}
    </ul>
  );
}

export interface ReadoutItem {
  label: string;
  value: string;
  strong?: boolean;
  wide?: boolean;
  minW?: number;
}

export function Readout({ items, compact }: { items: ReadoutItem[]; compact: boolean }) {
  return (
    <dl className={compact ? "grid grid-cols-3 gap-3" : "flex flex-wrap gap-x-8 gap-y-3"}>
      {items.map((item) => (
        <div
          key={item.label}
          className={`grid gap-[2px] ${compact ? "content-end" : "content-start"} ${
            compact && item.wide ? "col-span-3" : ""
          }`}
          style={item.minW ? { minWidth: item.minW } : undefined}
        >
          <dt className="text-[12px] leading-[17.4px] font-medium text-secondary">
            <bdi>{item.label}</bdi>
          </dt>
          <dd
            className="text-[14px] leading-[20.3px] font-medium whitespace-nowrap tabular-nums"
            style={item.strong ? { color: "var(--lr-accent)" } : undefined}
          >
            <bdi dir="ltr">{item.value}</bdi>
          </dd>
        </div>
      ))}
    </dl>
  );
}

interface TransportProps {
  playing: boolean;
  atEnd: boolean;
  compact: boolean;
  fraction: number;
  moments: ReplayMoment[];
  t0: number;
  t1: number;
  speed: ReplaySpeed;
  sliderLabel: string;
  valueText: string;
  valueNow: number;
  onToggle: () => void;
  onScrubFraction: (fraction: number) => void;
  onSliderKey: (key: string, shift: boolean) => boolean;
  onSpeed: (speed: ReplaySpeed) => void;
}

const SPEEDS: ReplaySpeed[] = [0.5, 1, 2, 4];

export function Transport(props: TransportProps) {
  const { playing, atEnd, compact, fraction, moments, t0, t1, speed } = props;
  const playLabel = playing ? "Pause" : atEnd ? "Replay" : "Play";
  const playName = playing ? "Pause replay" : atEnd ? "Replay from the start" : "Play replay";
  const PlayIcon = playing ? Pause : atEnd ? RotateCcw : Play;
  return (
    <div
      className={
        compact
          ? "grid grid-cols-[50px_1fr] items-center gap-x-3 gap-y-2"
          : "flex h-11 items-center gap-4"
      }
    >
      <button
        type="button"
        aria-label={playName}
        onClick={props.onToggle}
        className={`flex h-[38px] shrink-0 items-center justify-center gap-2 rounded-[14px] px-4 text-[13px] leading-[18.85px] font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
          compact ? "order-2 w-[50px]" : "w-[108px]"
        }`}
        style={{ backgroundColor: "var(--lr-accent)" }}
      >
        <PlayIcon size={16} strokeWidth={1.5} aria-hidden="true" />
        <span className={compact ? "sr-only" : undefined}>{playLabel}</span>
      </button>
      <div className={compact ? "order-1 col-span-2" : "min-w-0 flex-1"}>
        <div
          role="slider"
          tabIndex={0}
          aria-label={props.sliderLabel}
          aria-valuemin={t0}
          aria-valuemax={t1}
          aria-valuenow={Math.round(props.valueNow)}
          aria-valuetext={props.valueText}
          className="group flex h-11 cursor-pointer items-center rounded-[14px] px-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          onKeyDown={(e) => {
            if (props.onSliderKey(e.key, e.shiftKey)) e.preventDefault();
          }}
          onPointerDown={(e) => {
            const el = e.currentTarget;
            el.setPointerCapture(e.pointerId);
            const move = (clientX: number) => {
              const rect = el.getBoundingClientRect();
              const track = rect.width - 20;
              let f = (clientX - rect.left - 10) / (track || 1);
              if (getComputedStyle(el).direction === "rtl") f = 1 - f;
              props.onScrubFraction(Math.min(1, Math.max(0, f)));
            };
            move(e.clientX);
            const onMove = (ev: PointerEvent) => move(ev.clientX);
            const onUp = () => {
              el.removeEventListener("pointermove", onMove);
              el.removeEventListener("pointerup", onUp);
            };
            el.addEventListener("pointermove", onMove);
            el.addEventListener("pointerup", onUp);
          }}
        >
          <div className="relative h-1 w-full rounded-full bg-control-track">
            <div
              className="absolute inset-y-0 start-0 rounded-full"
              style={{ width: `${fraction * 100}%`, backgroundColor: "var(--lr-accent)" }}
            />
            {moments.map((m) => (
              <span
                key={m.id}
                aria-hidden="true"
                className={`absolute top-1/2 h-3 w-[2px] -translate-y-1/2 rounded-[1px] ${
                  m.kind === "incident" ? "bg-warning" : "bg-foreground"
                }`}
                style={{ insetInlineStart: `calc(${((m.time - t0) / (t1 - t0 || 1)) * 100}% - 1px)` }}
              />
            ))}
            <span
              aria-hidden="true"
              className="absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-control-thumb shadow-[0_0_0_0.5px_rgb(0_0_0/0.07),0_1px_2px_rgb(0_0_0/0.14),0_2px_6px_rgb(0_0_0/0.06)]"
              style={{ insetInlineStart: `calc(${fraction * 100}% - 8px)` }}
            />
          </div>
        </div>
      </div>
      <div
        role="radiogroup"
        aria-label="Playback speed"
        className={`flex h-[38px] shrink-0 items-center rounded-[14px] border border-border bg-surface-muted p-[3px] ${
          compact ? "order-3 justify-self-start" : ""
        }`}
      >
        {SPEEDS.map((s, i) => {
          const selected = s === speed;
          return (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => props.onSpeed(s)}
              onKeyDown={(e) => {
                const dir =
                  e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                if (!dir) return;
                e.preventDefault();
                const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
                const next = SPEEDS[(i + (rtl ? -dir : dir) + SPEEDS.length) % SPEEDS.length]!;
                props.onSpeed(next);
                const group = e.currentTarget.parentElement;
                requestAnimationFrame(() => {
                  group?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[
                    SPEEDS.indexOf(next)
                  ]?.focus();
                });
              }}
              className={`flex h-[30px] shrink-0 items-center rounded-[10px] px-3 text-[13px] leading-[18.85px] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                selected
                  ? "bg-surface shadow-[inset_0_0_0_1px_var(--border)]"
                  : "text-muted hover:text-foreground"
              }`}
              style={selected ? { color: "var(--lr-accent)" } : undefined}
            >
              <bdi dir="ltr">{s}×</bdi>
            </button>
          );
        })}
      </div>
    </div>
  );
}

