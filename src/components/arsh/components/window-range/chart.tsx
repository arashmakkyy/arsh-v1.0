import { motion } from "motion/react";
import { chartPaths } from "./engine";

/** The area chart drawn twice: muted everywhere, full color inside the clip. */
export function ChartSvg({
  data,
  muted,
}: {
  data: readonly number[];
  muted?: boolean;
}) {
  const { line, area } = chartPaths(data);
  return (
    <svg
      viewBox="0 0 1000 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="block h-full w-full"
      style={muted ? { opacity: 0.32 } : undefined}
    >
      <path d={area} fill="var(--wr-accent)" fillOpacity={0.14} />
      <path
        d={line}
        fill="none"
        stroke="var(--wr-accent)"
        strokeWidth={1.75}
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Pulsing dot on the latest point. */
export function LiveDot({ x, y, reduced }: { x: number; y: number; reduced: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute z-10 size-2 rounded-full"
      style={{ left: x - 4, top: y - 4, background: "var(--wr-accent)" }}
    >
      {!reduced && (
        <motion.span
          className="absolute inset-0 rounded-full"
          style={{ background: "var(--wr-accent)" }}
          animate={{ scale: [1, 3.2], opacity: [0.35, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
        />
      )}
    </span>
  );
}
