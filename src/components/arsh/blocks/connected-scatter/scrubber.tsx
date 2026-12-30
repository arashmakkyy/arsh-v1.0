import { useRef } from "react";
import { ACCENT } from "./chart";
import { PlayButton } from "./parts";
import type { ConnectedScatterLabels, ScatterPoint } from "./types";
export function Scrubber(props: {
  points: ScatterPoint[];
  headT: number;
  month: number;
  playing: boolean;
  labels: ConnectedScatterLabels;
  rtl: boolean;
  valueText: string;
  onPlay: () => void;
  onScrub: (t: number) => void;
  onSettle: (t: number) => void;
  onKey: (index: number) => void;
}) {
  const n = props.points.length;
  const frac = n > 1 ? props.headT / (n - 1) : 0;
  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const posToT = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return 0;
    let f = (clientX - rect.left) / rect.width;
    if (props.rtl) f = 1 - f;
    return Math.max(0, Math.min(n - 1, f * (n - 1)));
  };
  const quarterIdx = [0, 3, 6, 9, 12, n - 1].filter(
    (v, i, a) => v < n && a.indexOf(v) === i,
  );
  return (
    <div className="mt-[17px] flex flex-col gap-2 @min-[560px]:flex-row @min-[560px]:items-start @min-[560px]:gap-[26px]">
      <PlayButton
        playing={props.playing}
        atEnd={props.headT >= n - 1 && !props.playing}
        labels={props.labels}
        onClick={props.onPlay}
      />
      <div className="min-w-0 flex-1 px-[10px]">
        <div
          ref={trackRef}
          role="slider"
          tabIndex={0}
          aria-label={props.labels.scrubber}
          aria-valuemin={0}
          aria-valuemax={n - 1}
          aria-valuenow={props.month}
          aria-valuetext={props.valueText}
          className="group relative h-[44px] cursor-pointer touch-none outline-none"
          onPointerDown={(e) => {
            dragging.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            props.onScrub(posToT(e.clientX));
          }}
          onPointerMove={(e) => {
            if (dragging.current) props.onScrub(posToT(e.clientX));
          }}
          onPointerUp={(e) => {
            dragging.current = false;
            props.onSettle(posToT(e.clientX));
          }}
          onKeyDown={(e) => {
            const cur = Math.round(props.headT);
            const step =
              e.key === "ArrowRight"
                ? props.rtl
                  ? -1
                  : 1
                : e.key === "ArrowLeft"
                  ? props.rtl
                    ? 1
                    : -1
                  : e.key === "PageUp"
                    ? 3
                    : e.key === "PageDown"
                      ? -3
                      : null;
            if (step !== null) {
              e.preventDefault();
              props.onKey(Math.max(0, Math.min(n - 1, cur + step)));
            } else if (e.key === "Home" || e.key === "End") {
              e.preventDefault();
              props.onKey(e.key === "Home" ? 0 : n - 1);
            }
          }}
        >
          <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-surface-muted">
            <span
              className="block h-full rounded-full"
              style={{
                width: `${frac * 100}%`,
                backgroundColor: ACCENT,
                marginInlineStart: 0,
              }}
            />
          </div>
          {props.points.map((pt, i) => (
            <span
              key={pt.label}
              aria-hidden="true"
              className="absolute top-1/2 size-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-surface"
              style={{ insetInlineStart: `${(i / (n - 1)) * 100}%` }}
            />
          ))}
          <span
            aria-hidden="true"
            className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--control-thumb)] shadow-[0_0_0_0.5px_oklch(0_0_0/0.07),0_1px_2px_oklch(0_0_0/0.14),0_2px_6px_oklch(0_0_0/0.06)] group-focus-visible:size-6 rtl:translate-x-1/2"
            style={{ insetInlineStart: `${frac * 100}%` }}
          >
            <span
              className="absolute inset-0 m-auto size-2 rounded-full"
              style={{ backgroundColor: ACCENT }}
            />
          </span>
        </div>
        <div className="relative -mt-1 hidden h-[17.4px] @min-[560px]:block">
          {quarterIdx.map((i) => (
            <span
              key={i}
              className="absolute -translate-x-1/2 text-[12px] leading-[17.4px] tracking-[-0.065px] whitespace-nowrap text-muted rtl:translate-x-1/2"
              style={{ insetInlineStart: `${(i / (n - 1)) * 100}%` }}
            >
              <bdi dir="ltr">
                {i === 0 || i === 12 || i === n - 1
                  ? props.points[i]?.label
                  : props.points[i]?.label.split(" ")[0]}
              </bdi>
            </span>
          ))}
        </div>
        <div className="relative -mx-[10px] -mt-1 h-[17.4px] @min-[560px]:hidden">
          {[0, n - 1].map((i) => (
            <span
              key={i}
              className={`absolute text-[12px] leading-[17.4px] tracking-[-0.065px] whitespace-nowrap text-muted ${i === 0 ? "translate-x-0" : "-translate-x-full rtl:translate-x-0"}`}
              style={{ insetInlineStart: `${(i / (n - 1)) * 100}%` }}
            >
              <bdi dir="ltr">{props.points[i]?.label}</bdi>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
