import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Flag } from "./flags";
import { MAP_H, MAP_W, landPath, project } from "./land";
import type { LiveVisitorEvent, LiveVisitorPing } from "./types";

export const ACCENT =
  "oklch(from var(--accent) calc(max(l, min(l + 0.08, 0.63))) c h)";
export const ROW_H = 36;

export function VisitorMap({
  visitors,
  labelled,
}: {
  visitors: LiveVisitorPing[];
  labelled: LiveVisitorEvent | null;
}) {
  const reduced = useReducedMotion();
  const labelAt =
    labelled?.lat != null && labelled?.lon != null
      ? project(labelled.lat, labelled.lon)
      : null;
  return (
    <div aria-hidden="true" className="relative mx-5 mt-4 @max-[520px]:mx-4">
      <svg
        viewBox={`0 0 ${MAP_W} ${MAP_H}`}
        className="block h-auto w-full"
        role="presentation"
      >
        <path
          d={landPath()}
          fill="none"
          stroke="color-mix(in oklab, var(--foreground) 36%, transparent)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <AnimatePresence>
          {visitors.map((ping) => {
            const { x, y } = project(ping.lat, ping.lon);
            const strong = ping.kind === "event";
            return (
              <g key={ping.id}>
                {!reduced ? (
                  <motion.circle
                    cx={x}
                    cy={y}
                    r={strong ? 5 : 4}
                    fill="none"
                    stroke={ACCENT}
                    strokeWidth={strong ? 1.6 : 1.2}
                    style={{ transformBox: "fill-box", transformOrigin: "center" }}
                    initial={{ scale: 0.4, opacity: strong ? 0.85 : 0.6 }}
                    animate={{ scale: strong ? 3.4 : 2.8, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.9, ease: "easeOut" }}
                  />
                ) : null}
                <motion.circle
                  cx={x}
                  cy={y}
                  r={strong ? 3.6 : 3.1}
                  fill={ACCENT}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.4 }}
                />
              </g>
            );
          })}
        </AnimatePresence>
      </svg>
      <AnimatePresence>
        {labelled && labelAt ? (
          <motion.span
            key={labelled.id}
            className="absolute z-10 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-surface py-1 pe-2.5 ps-1.5 text-xs leading-4 text-foreground shadow-[0_8px_24px_-8px_oklch(0%_0_0/0.16),0_1px_3px_oklch(0%_0_0/0.05)]"
            style={{
              left: `${Math.min(88, Math.max(12, (labelAt.x / MAP_W) * 100))}%`,
              top: `${(labelAt.y / MAP_H) * 100}%`,
              translate: "0 calc(-100% - 10px)",
            }}
            initial={{ opacity: 0, scale: reduced ? 1 : 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: reduced ? 0 : 0.18 }}
          >
            <Flag country={labelled.country} custom={labelled.flag} />
            <bdi>{labelled.city}</bdi>
          </motion.span>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

