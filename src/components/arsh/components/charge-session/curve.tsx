import { useId, useMemo, type RefObject } from "react";
import { curveFactor } from "./math";

export interface CurveRefs {
  clip: RefObject<SVGRectElement | null>;
  beyond: RefObject<SVGRectElement | null>;
  limitLine: RefObject<SVGLineElement | null>;
  point: RefObject<HTMLSpanElement | null>;
  readout: RefObject<HTMLSpanElement | null>;
}

const fg = (pct: number) => `color-mix(in oklab, var(--foreground) ${pct}%, transparent)`;
const ENERGY = "var(--charge-energy, var(--charge-accent, var(--accent)))";
/** Plot geometry in the 1000x300 viewBox: plateau at y=44, axis at y=288. */
export const curveY = (factor: number) => 288 - factor * 244;

function curvePath(taperAt: number): string {
  const pts: string[] = [];
  for (let x = 0; x <= 1000; x += 5) {
    pts.push(`${x === 0 ? "M" : "L"} ${x.toFixed(1)} ${curveY(curveFactor(x / 10, taperAt)).toFixed(1)}`);
  }
  return pts.join(" ");
}

/** Charge curve plot with traveled segment, area, limit marker and live point. */
export function Curve({
  refs,
  taperAt,
  startCharge,
  limit,
  maxPower,
  title,
}: {
  refs: CurveRefs;
  taperAt: number;
  startCharge: number;
  limit: number;
  maxPower: number;
  title: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const area = `cs-area-${uid}`;
  const done = `cs-done-${uid}`;
  const line = useMemo(() => curvePath(taperAt), [taperAt]);
  return (
    <section aria-label={title} className="grid min-w-0 gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[13px] font-medium leading-[1.45]">{title}</span>
        <span ref={refs.readout} dir="ltr" className="text-[13px] leading-[1.45] text-[var(--text-muted)] [unicode-bidi:isolate]" />
      </div>
      <div className="relative h-[197px] touch-pan-y" aria-hidden="true">
        <svg
          viewBox="0 0 1000 300"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full rtl:-scale-x-100"
          focusable="false"
        >
          <defs>
            <linearGradient id={area} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopOpacity="0.2" style={{ stopColor: ENERGY }} />
              <stop offset="1" stopOpacity="0.02" style={{ stopColor: ENERGY }} />
            </linearGradient>
            <clipPath id={done}>
              <rect ref={refs.clip} x={startCharge * 10} y="0" width="0" height="300" />
            </clipPath>
          </defs>
          <line x1="0" x2="1000" y1="44" y2="44" vectorEffect="non-scaling-stroke" style={{ stroke: "var(--border-subtle)" }} />
          <line x1="0" x2="1000" y1="166" y2="166" vectorEffect="non-scaling-stroke" style={{ stroke: "var(--border-subtle)" }} />
          <line x1="0" x2="1000" y1="288" y2="288" vectorEffect="non-scaling-stroke" style={{ stroke: "var(--border)" }} />
          <rect ref={refs.beyond} x={limit * 10} y="0" width={(100 - limit) * 10} height="288" style={{ fill: fg(3) }} />
          <path d={`${line} L 1000 288 L 0 288 Z`} fill={`url(#${area})`} clipPath={`url(#${done})`} />
          <path
            d={line}
            fill="none"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
            style={{ stroke: "var(--border-strong)" }}
          />
          <path
            d={line}
            fill="none"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
            clipPath={`url(#${done})`}
            style={{ stroke: ENERGY }}
          />
          <line
            ref={refs.limitLine}
            x1={limit * 10}
            x2={limit * 10}
            y1="14"
            y2="288"
            strokeDasharray="4 4"
            vectorEffect="non-scaling-stroke"
            style={{ stroke: "var(--foreground)" }}
          />
        </svg>
        <span dir="ltr" className="absolute start-0 top-2 text-xs leading-[1.45] text-[var(--text-muted)]">
          {Math.round(maxPower)} kW
        </span>
        <span
          ref={refs.point}
          className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 rtl:translate-x-1/2"
          style={{ background: ENERGY, borderColor: "var(--surface)", insetInlineStart: `${startCharge}%`, top: "14.7%" }}
        />
        <div className="absolute inset-x-0 bottom-0 flex justify-between text-xs leading-[1.45] text-[var(--text-muted)]">
          <span>0%</span>
          <span>50%</span>
          <span>100%</span>
        </div>
      </div>
    </section>
  );
}
