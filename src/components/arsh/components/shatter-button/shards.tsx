import type { ReactNode } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import type { ShardCell } from "./voronoi";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function Shard({
  cell,
  progress,
  width,
  height,
  children,
}: {
  cell: ShardCell;
  progress: MotionValue<number>;
  width: number;
  height: number;
  children: ReactNode;
}) {
  // Shards near the impact fly first; far shards lag behind.
  const delay = cell.distance * 0.22;
  const local = (p: number) => clamp01((p - delay) / (1 - delay));
  const x = useTransform(progress, (p) => cell.vx * local(p));
  const y = useTransform(progress, (p) => {
    const t = local(p);
    return cell.vy * t + 250 * t * t;
  });
  const rotate = useTransform(progress, (p) => cell.spin * local(p));
  const rotateX = useTransform(progress, (p) => cell.tiltX * local(p));
  const rotateY = useTransform(progress, (p) => cell.tiltY * local(p));
  const opacity = useTransform(progress, (p) => {
    const t = local(p);
    return t < 0.68 ? 1 : 1 - (t - 0.68) / 0.32;
  });
  const sheen = useTransform(progress, (p) => {
    const t = local(p);
    return Math.max(0, Math.sin(cell.phase + t * 9)) * 0.34 * (1 - t);
  });
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{
        clipPath: cell.polygon,
        transformOrigin: `${cell.cx}px ${cell.cy}px`,
        transformPerspective: 700,
        x,
        y,
        rotate,
        rotateX,
        rotateY,
        opacity,
      }}
    >
      <div style={{ width, height }} className="relative">
        {children}
      </div>
      <motion.div
        className="absolute inset-0"
        style={{
          opacity: sheen,
          background:
            "linear-gradient(115deg, transparent 30%, color-mix(in oklab, var(--surface) 85%, transparent) 50%, transparent 70%)",
        }}
      />
    </motion.div>
  );
}

export function ShardLayer({
  cells,
  progress,
  width,
  height,
  children,
}: {
  cells: ShardCell[];
  progress: MotionValue<number>;
  width: number;
  height: number;
  children: ReactNode;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute start-0 top-0 z-10"
      style={{ width, height }}
    >
      {cells.map((cell, i) => (
        <Shard key={i} cell={cell} progress={progress} width={width} height={height}>
          {children}
        </Shard>
      ))}
    </div>
  );
}

export function CrackLayer({
  lines,
  width,
  height,
}: {
  lines: string[];
  width: number;
  height: number;
}) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute start-0 top-0 z-10"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
    >
      {lines.map((points, i) => (
        <motion.polyline
          key={i}
          points={points}
          stroke="color-mix(in oklab, var(--foreground) 42%, transparent)"
          strokeWidth={1}
          initial={{ pathLength: 0, opacity: 0.9 }}
          animate={{ pathLength: 1, opacity: 0.55 }}
          transition={{ duration: 0.14, ease: "easeOut", delay: i * 0.006 }}
        />
      ))}
    </svg>
  );
}
