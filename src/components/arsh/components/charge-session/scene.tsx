import { useId, type RefObject } from "react";
import { PACK, packX } from "./math";

export const PACKET_COUNT = 18;

export interface SceneRefs {
  fill: RefObject<SVGRectElement | null>;
  beyond: RefObject<SVGRectElement | null>;
  front: RefObject<SVGLineElement | null>;
  limitLine: RefObject<SVGLineElement | null>;
  led: RefObject<SVGRectElement | null>;
  core: RefObject<SVGPathElement | null>;
  packets: RefObject<Array<SVGCircleElement | null>>;
}

const fg = (pct: number) => `color-mix(in oklab, var(--foreground) ${pct}%, transparent)`;
const mixBg = (pct: number) =>
  `color-mix(in oklab, var(--foreground) ${pct}%, var(--background))`;
const ENERGY = "var(--charge-energy, var(--charge-accent, var(--accent)))";

/** Charger, cable and battery pack. Animated attributes are written by the engine. */
export function Scene({ refs, startCharge, limit }: { refs: SceneRefs; startCharge: number; limit: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const metal = `cs-metal-${uid}`;
  const pack = `cs-pack-${uid}`;
  const cells = Array.from({ length: 9 }, (_, i) => PACK.x + (PACK.width * (i + 1)) / 10);
  return (
    <svg
      viewBox="0 0 1000 240"
      className="block h-auto w-full rtl:-scale-x-100"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={metal} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: mixBg(8) }} />
          <stop offset=".3" style={{ stopColor: mixBg(2.5) }} />
          <stop offset=".55" style={{ stopColor: mixBg(10) }} />
          <stop offset=".8" style={{ stopColor: mixBg(4) }} />
          <stop offset="1" style={{ stopColor: mixBg(12) }} />
        </linearGradient>
        <clipPath id={pack}>
          <rect x={PACK.x} y="32" width={PACK.width} height="176" rx="32" />
        </clipPath>
      </defs>
      <rect x="12" y="28" width="72" height="184" rx="18" fill={`url(#${metal})`} style={{ stroke: fg(16) }} />
      <rect x="28" y="46" width="40" height="24" rx="6" className="fill-[color-mix(in_oklab,var(--foreground)_82%,var(--background))] dark:fill-[oklch(from_var(--background)_calc(l-0.06)_0_0)]" />
      <rect ref={refs.led} x="44" y="96" width="8" height="56" rx="4" style={{ fill: ENERGY }} />
      <path
        d="M 84 176 C 140 238 168 120 212 120"
        fill="none"
        strokeWidth="14"
        strokeLinecap="round"
        style={{ stroke: mixBg(15) }}
      />
      <path
        ref={refs.core}
        d="M 84 176 C 140 238 168 120 212 120"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.55"
        style={{ stroke: ENERGY }}
      />
      <rect x="72" y="166" width="18" height="20" rx="5" opacity="0.85" className="fill-[color-mix(in_oklab,var(--foreground)_82%,var(--background))] dark:fill-[oklch(from_var(--background)_calc(l-0.06)_0_0)]" />
      <rect
        x="210"
        y="96"
        width="42"
        height="48"
        rx="10"
        strokeWidth="1.5"
        style={{ fill: "var(--surface)", stroke: fg(22) }}
      />
      <rect
        x={PACK.shellX}
        y="20"
        width={PACK.shellWidth}
        height="200"
        rx="44"
        strokeWidth="1.5"
        style={{ fill: "var(--surface)", stroke: fg(22) }}
      />
      <g clipPath={`url(#${pack})`}>
        <rect x={PACK.x} y="32" width={PACK.width} height="176" style={{ fill: mixBg(8.5) }} />
        <rect
          ref={refs.fill}
          x={PACK.x}
          y="32"
          width={(PACK.width * startCharge) / 100}
          height="176"
          style={{ fill: ENERGY }}
        />
        <rect
          ref={refs.beyond}
          x={packX(limit)}
          y="32"
          width={PACK.x + PACK.width - packX(limit)}
          height="176"
          style={{ fill: fg(7) }}
        />
        {cells.map((x) => (
          <line key={x} x1={x} x2={x} y1="46" y2="194" style={{ stroke: fg(7) }} />
        ))}
        <line
          ref={refs.front}
          x1={packX(startCharge)}
          x2={packX(startCharge)}
          y1="32"
          y2="208"
          strokeWidth="2"
          opacity="0.55"
          style={{ stroke: "var(--neutral-0)" }}
        />
      </g>
      <line
        ref={refs.limitLine}
        x1={packX(limit)}
        x2={packX(limit)}
        y1="20"
        y2="220"
        strokeWidth="1.5"
        strokeDasharray="4 4"
        style={{ stroke: "var(--foreground)" }}
      />
      <g>
        {Array.from({ length: PACKET_COUNT }, (_, i) => (
          <circle
            key={i}
            ref={(el) => {
              if (refs.packets.current) refs.packets.current[i] = el;
            }}
            cx="84"
            cy="176"
            r="5.5"
            opacity="0"
            style={{ fill: ENERGY }}
          />
        ))}
      </g>
    </svg>
  );
}
