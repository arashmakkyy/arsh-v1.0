import { motion, useTransform, type MotionValue } from "motion/react";
import { Check, X } from "lucide-react";
import type { RefreshPhase } from "./use-pull";
import type { StretchRefreshLabels } from "./stretch-refresh";

/**
 * Refresh glyph: a solid arc with an arrowhead, trailing into a dotted
 * segment. `mirrored` flips it to the counter-clockwise (reset) form.
 */
export function RefreshGlyphIcon({
  size = 16,
  mirrored = false,
}: {
  size?: number;
  mirrored?: boolean;
}) {
  const dots = [62, 40, 18, -4].map((deg, i) => {
    const a = (deg * Math.PI) / 180;
    return {
      cx: 8 + 6.7 * Math.cos(a),
      cy: 8 + 6.7 * Math.sin(a),
      o: 0.9 - i * 0.15,
    };
  });
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      aria-hidden
      style={mirrored ? { transform: "scaleX(-1)" } : undefined}
    >
      <path
        d="M 8.58 14.67 A 6.7 6.7 0 1 1 12.12 2.72"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path d="M 11.1 1.2 L 14.5 4.3 L 10.7 4.7 Z" fill="currentColor" />
      {dots.map((d, i) => (
        <circle key={i} cx={d.cx} cy={d.cy} r="0.85" fill="currentColor" opacity={d.o} />
      ))}
    </svg>
  );
}

/** Refresh glyph; spins while refreshing, resolves to a check. */
export function RefreshGlyph({ phase, reduced }: { phase: RefreshPhase; reduced: boolean }) {
  if (phase === "done") return <Check size={16} className="text-tone-green" aria-hidden />;
  if (phase === "error") return <X size={16} className="text-tone-rose" aria-hidden />;
  return (
    <motion.span
      aria-hidden
      className="flex"
      animate={phase === "refreshing" && !reduced ? { rotate: 360 } : { rotate: 0 }}
      transition={
        phase === "refreshing" && !reduced
          ? { duration: 0.9, repeat: Infinity, ease: "linear" }
          : { duration: 0.2 }
      }
    >
      <RefreshGlyphIcon size={16} />
    </motion.span>
  );
}

/** The stretching line + status text revealed in the tray above the sheet. */
export function Indicator({
  pull,
  threshold,
  phase,
  armed,
  result,
  labels,
  reduced,
}: {
  pull: MotionValue<number>;
  threshold: number;
  phase: RefreshPhase;
  armed: boolean;
  result: string;
  labels: StretchRefreshLabels;
  reduced: boolean;
}) {
  const y = useTransform(pull, (v) => -17 + v * 0.5);
  const opacity = useTransform(pull, (v) =>
    phase === "refreshing" || phase === "done" || phase === "error" ? 1 : Math.min(1, v / 22),
  );
  const scaleX = useTransform(pull, (v) => Math.min(1, v / threshold));
  const status =
    phase === "refreshing"
      ? labels.refreshing
      : phase === "done" || phase === "error"
        ? result
        : armed
          ? labels.release
          : labels.pull;
  const settled = phase === "done" || phase === "error";
  return (
    <motion.div
      aria-hidden
      style={{ y: reduced ? 15 : y, opacity }}
      className="pointer-events-none absolute inset-x-0 top-0 z-0 flex flex-col items-center"
    >
      <div className="flex h-[34px] flex-col items-center pt-[3px]">
        {settled ? (
          <span className="mt-[9px] flex items-center gap-1.5 text-[12px] font-medium leading-4 text-foreground">
            {phase === "done" ? (
              <Check size={14} className="text-tone-green" />
            ) : (
              <X size={14} className="text-tone-rose" />
            )}
            <bdi>{status}</bdi>
          </span>
        ) : (
          <>
            <span className="relative block h-[3px] w-[72px] overflow-hidden rounded-full bg-border">
              {phase === "refreshing" ? (
                <motion.span
                  className="absolute inset-y-0 w-[40%] rounded-full bg-foreground"
                  animate={reduced ? { x: "75%" } : { x: ["-110%", "260%"] }}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { duration: 1.05, repeat: Infinity, ease: "easeInOut" }
                  }
                />
              ) : (
                <motion.span
                  style={{ scaleX }}
                  className={`absolute inset-0 rounded-full ${armed ? "bg-foreground" : "bg-muted"}`}
                />
              )}
            </span>
            <span
              className={`mt-[9px] text-[12px] font-medium leading-4 ${
                armed || phase === "refreshing" ? "text-foreground" : "text-muted"
              }`}
            >
              <bdi>{status}</bdi>
            </span>
          </>
        )}
      </div>
    </motion.div>
  );
}

