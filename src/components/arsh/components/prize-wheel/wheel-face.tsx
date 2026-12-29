import type { RefObject } from "react";
import type { Arc, PrizeSegment } from "./types";

const point = (angleDeg: number, radius: number) => {
  const rad = (angleDeg * Math.PI) / 180;
  return [200 + radius * Math.sin(rad), 200 - radius * Math.cos(rad)] as const;
};

const ACCENT = "var(--pw-accent)";

export function WheelFace({
  segments,
  arcs,
  winner,
  rotorRef,
  flapRef,
}: {
  segments: PrizeSegment[];
  arcs: Arc[];
  winner: number | null;
  rotorRef: RefObject<HTMLDivElement | null>;
  flapRef: RefObject<SVGGElement | null>;
}) {
  return (
    <>
      <div
        aria-hidden="true"
        className="absolute inset-[4%] rounded-full shadow-[0_1px_2px_oklch(from_var(--foreground)_calc(min(l,0.2))_c_h/0.06),0_30px_60px_-28px_oklch(from_var(--foreground)_calc(min(l,0.2))_c_h/0.32),0_12px_24px_-16px_oklch(from_var(--foreground)_calc(min(l,0.2))_c_h/0.16)]"
      />
      <div ref={rotorRef} className="absolute inset-0 will-change-transform">
        <svg viewBox="0 0 400 400" className="block h-full w-full [direction:ltr]" aria-hidden="true">
          {segments.map((segment, i) => {
            const arc = arcs[i];
            if (!arc) return null;
            const [x0, y0] = point(arc.start, 162);
            const [x1, y1] = point(arc.end, 162);
            const large = arc.end - arc.start > 180 ? 1 : 0;
            const won = winner === i;
            const fill = won
              ? ACCENT
              : segment.featured
                ? "color-mix(in oklab, var(--pw-accent) 16%, var(--surface))"
                : i % 2 === 0
                  ? "var(--surface)"
                  : "var(--surface-muted)";
            const labelFill = won
              ? "var(--control-thumb)"
              : segment.featured
                ? "var(--pw-accent-strong)"
                : "var(--text-secondary)";
            return (
              <g key={segment.id ?? `${segment.label}-${i}`}>
                <path
                  d={`M200 200L${x0.toFixed(2)} ${y0.toFixed(2)}A162 162 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}Z`}
                  style={{ fill, transition: "fill 450ms ease" }}
                />
                {arc.end - arc.start >= 13 ? (
                  <text
                    x="200"
                    y="52"
                    textAnchor="end"
                    transform={`rotate(${arc.mid} 200 200) rotate(-90 200 52)`}
                    style={{
                      fill: labelFill,
                      fontSize: 13,
                      fontWeight: 500,
                      letterSpacing: "-0.1px",
                      transition: "fill 450ms ease",
                    }}
                  >
                    {segment.label}
                  </text>
                ) : null}
              </g>
            );
          })}
          {arcs.map((arc, i) => (
            <line
              key={`divider-${i}`}
              x1="200"
              y1="200"
              x2="200"
              y2="38"
              transform={`rotate(${arc.start} 200 200)`}
              style={{ stroke: "var(--border)" }}
              strokeWidth="1"
            />
          ))}
          <circle
            cx="200"
            cy="200"
            r="162"
            fill="none"
            strokeWidth="1"
            style={{ stroke: "color-mix(in oklab, var(--border-strong) 55%, var(--surface))" }}
          />
          <circle
            cx="200"
            cy="200"
            r="170"
            fill="none"
            strokeWidth="16"
            style={{ stroke: "color-mix(in oklab, var(--border-strong) 60%, var(--surface-muted))" }}
          />
          <circle
            cx="200"
            cy="200"
            r="177.5"
            fill="none"
            strokeWidth="1"
            style={{ stroke: "color-mix(in oklab, var(--foreground) 14%, transparent)" }}
          />
          {arcs.map((arc, i) => (
            <g key={`peg-${i}`} transform={`rotate(${arc.start} 200 200)`}>
              <circle
                cx="200"
                cy="30"
                r="3.6"
                strokeWidth="1"
                style={{
                  fill: "var(--control-thumb)",
                  stroke: "color-mix(in oklab, var(--foreground) 28%, transparent)",
                }}
              />
              <circle cx="199.1" cy="29.1" r="1.2" style={{ fill: "var(--control-thumb)", opacity: 0.8 }} />
            </g>
          ))}
        </svg>
      </div>
      <svg viewBox="0 0 400 400" className="pointer-events-none absolute inset-0 h-full w-full [direction:ltr]" aria-hidden="true">
        <defs>
          <linearGradient id="arsh-prize-wheel-sheen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: "var(--control-thumb)", stopOpacity: 0.85 }} />
            <stop offset="0.45" style={{ stopColor: "var(--control-thumb)", stopOpacity: 0 }} />
            <stop offset="1" style={{ stopColor: "var(--control-thumb)", stopOpacity: 0.35 }} />
          </linearGradient>
        </defs>
        <circle cx="200" cy="200" r="170" fill="none" stroke="url(#arsh-prize-wheel-sheen)" strokeWidth="16" />
        <g ref={flapRef}>
          <path
            d="M193.69 8.55A6.5 6.5 0 1 1 206.31 8.55L201.46 28.36A1.5 1.5 0 0 1 198.54 28.36Z"
            strokeWidth="1"
            style={{
              fill: ACCENT,
              stroke: "color-mix(in oklab, var(--foreground) 14%, transparent)",
            }}
          />
          <circle
            cx="200"
            cy="7"
            r="2.6"
            strokeWidth="1"
            style={{
              fill: "var(--control-thumb)",
              stroke: "color-mix(in oklab, var(--foreground) 28%, transparent)",
            }}
          />
        </g>
      </svg>
    </>
  );
}
