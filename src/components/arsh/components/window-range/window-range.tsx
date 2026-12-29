import type { CSSProperties } from "react";
import { chartPaths, clamp } from "./engine";
import { ChartSvg, LiveDot } from "./chart";
import { Roll } from "./roll";
import { useWindowRange, type Part } from "./use-window-range";
import { DEFAULT_LABELS, type WindowRangeProps } from "./types";

const ACCENT =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(l + 0.08, 0.63)) c h))";

/**
 * A time window over a live area chart: drag its edges to resize, drag or
 * flick it to pan with momentum, and the dates roll to their new values.
 */
export function WindowRange(props: WindowRangeProps) {
  const {
    data,
    min = 0,
    step = 1,
    label = "Date range",
    live = false,
    height = 112,
    disabled = false,
    format = (v: number) => String(Math.round(v)),
    ticks,
    className,
    style,
  } = props;
  const max = props.max ?? Math.max(min, data.length - 1);
  const domain = {
    min,
    max,
    step,
    minSpan: props.minSpan ?? step,
    maxSpan: props.maxSpan ?? max - min,
  };
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const h = clamp(height, 64, 240);
  const wr = useWindowRange({
    data,
    value: props.value,
    defaultValue: props.defaultValue,
    domain,
    largeStep: props.largeStep ?? Math.max(step, Math.round((max - min) / 10)),
    disabled,
    onValueChange: props.onValueChange,
    onValueCommit: props.onValueCommit,
  });
  const { frame, snapped, width, rtl, dragging } = wr;
  const inner = Math.max(width - 24, 0);
  const vx = (v: number) => {
    const f = (v - min) / Math.max(max - min, 1e-9);
    return rtl ? width - 12 - f * inner : 12 + f * inner;
  };
  const sx = vx(frame[0]);
  const ex = vx(frame[1]);
  const bodyLeft = Math.min(sx, ex);
  const bodyWidth = Math.max(Math.abs(ex - sx), 0);
  const span = snapped[1] - snapped[0];
  const spanText =
    props.formatSpan === null
      ? null
      : props.formatSpan
        ? props.formatSpan(span)
        : String(span);
  const lastY = chartPaths(wr.shownData).lastY;
  const instant = dragging !== null;

  const slider = (part: Part, name: string, now: number, lo: number, hi: number, text: string) => ({
    ref: (el: HTMLDivElement | null) => {
      wr.partRefs.current[part] = el;
    },
    role: "slider" as const,
    tabIndex: disabled ? -1 : 0,
    "aria-label": `${label}, ${name}`,
    "aria-valuemin": lo,
    "aria-valuemax": hi,
    "aria-valuenow": Math.round(now),
    "aria-valuetext": text,
    "aria-disabled": disabled || undefined,
    onKeyDown: wr.onKeyDown(part),
  });
  const sliderClass =
    "absolute top-0 h-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--wr-accent)] focus-visible:ring-offset-1";

  const edge = (part: "start" | "end") => {
    const isStart = part === "start";
    const left = isStart ? (rtl ? sx : sx - 12) : rtl ? ex - 12 : ex;
    return (
      <div
        {...slider(
          part,
          isStart ? labels.start : labels.end,
          snapped[isStart ? 0 : 1],
          isStart ? min : snapped[0] + domain.minSpan,
          isStart ? snapped[1] - domain.minSpan : max,
          format(snapped[isStart ? 0 : 1]),
        )}
        className={`${sliderClass} z-20 w-3 cursor-ew-resize ${
          isStart ? "rounded-s-[9px]" : "rounded-e-[9px]"
        }`}
        style={{ left, background: "var(--wr-accent)" }}
      >
        <span className="absolute start-1/2 top-1/2 h-4 w-[2.5px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/85 rtl:translate-x-1/2" />
      </div>
    );
  };

  return (
    <div
      role="group"
      aria-label={label}
      className={`text-[13px] leading-[1.45] tracking-[-0.005em] text-foreground ${disabled ? "opacity-50" : ""} ${className ?? ""}`}
      style={{ "--wr-accent": props.accent ?? ACCENT, ...style } as CSSProperties}
    >
      <div aria-hidden="true" className="relative flex items-baseline justify-between pb-2">
        <span className="font-medium">
          <Roll text={format(snapped[0])} dir={wr.rollDir} instant={instant} reduced={wr.reduced} />
        </span>
        {spanText !== null && (
          <span className="pointer-events-none absolute inset-x-0 text-center text-muted">
            <Roll text={spanText} dir={wr.rollDir} instant={instant} reduced={wr.reduced} />
          </span>
        )}
        <span className="font-medium">
          <Roll text={format(snapped[1])} dir={wr.rollDir} instant={instant} reduced={wr.reduced} />
        </span>
      </div>

      <div
        ref={wr.plotRef}
        onPointerDown={wr.onPointerDown}
        className="relative touch-pan-y overflow-hidden rounded-xl"
        style={{ height: h, cursor: disabled ? "default" : "pointer" }}
      >
        <div aria-hidden="true" className="absolute inset-x-3 bottom-0.5 top-2.5">
          <ChartSvg data={wr.shownData} muted />
        </div>
        <div
          aria-hidden="true"
          className="absolute top-0 h-full overflow-hidden"
          style={{ left: bodyLeft, width: bodyWidth }}
        >
          <div
            className="absolute bottom-0.5 top-2.5"
            style={{ left: 12 - bodyLeft, width: inner }}
          >
            <ChartSvg data={wr.shownData} />
          </div>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 z-10 h-full border-y-2"
          style={{
            left: bodyLeft,
            width: bodyWidth,
            borderColor: "var(--wr-accent)",
            background: dragging
              ? "color-mix(in oklab, var(--wr-accent) 7%, transparent)"
              : "transparent",
            transition: "background 0.18s ease",
          }}
        />
        {live && width > 0 && (
          <LiveDot x={vx(max)} y={10 + (lastY / 100) * (h - 12)} reduced={wr.reduced} />
        )}
        {edge("start")}
        <div
          {...slider(
            "body",
            labels.window,
            snapped[0],
            min,
            max - span,
            `${format(snapped[0])} ${labels.to} ${format(snapped[1])}`,
          )}
          className={`${sliderClass} z-10 cursor-grab active:cursor-grabbing`}
          style={{ left: bodyLeft, width: Math.max(bodyWidth, 1) }}
        />
        {edge("end")}
      </div>

      {ticks && ticks.length > 0 && (
        <div aria-hidden="true" className="relative mt-2 h-4 text-xs leading-4 text-muted">
          {ticks.map((tick) => (
            <span
              key={tick.value}
              className="absolute -translate-x-1/2 whitespace-nowrap"
              style={{ left: width ? vx(tick.value) : `${((tick.value - min) / Math.max(max - min, 1)) * 100}%` }}
            >
              {tick.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
