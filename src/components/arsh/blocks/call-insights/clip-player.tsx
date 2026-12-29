import { useEffect, useMemo, useRef } from "react";
import { motion } from "motion/react";
import { LoaderCircle, Pause, Play, RotateCcw } from "lucide-react";
import { ACCENT_FILL, cn } from "./cn";
import { formatClip, type CallMoment } from "./types";
import type { ClipStatus } from "./use-call";

function waveHeights(seed: string): number[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return Array.from({ length: 52 }, () => {
    h = Math.imul(h ^ (h >>> 13), 16777619);
    const v = ((h >>> 8) % 100) / 100;
    return 4 + Math.round(Math.pow(v, 1.2) * 10 + Math.abs(Math.sin(v * 9.4)) * 2);
  });
}

interface Props {
  moment: CallMoment;
  status: ClipStatus;
  second: number;
  progressRef: React.RefObject<number>;
  reduced: boolean;
  onTogglePlay: () => void;
  onSeek: (seconds: number) => void;
}

export function ClipPlayer(p: Props) {
  const heights = useMemo(() => waveHeights(p.moment.id), [p.moment.id]);
  const playedRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const paint = () => {
      const el = playedRef.current;
      if (el) {
        const ratio = Math.min(1, p.progressRef.current / (p.moment.clip || 1));
        el.style.clipPath = `inset(0 ${(1 - ratio) * 100}% 0 0)`;
      }
      if (p.status === "playing") raf = requestAnimationFrame(paint);
    };
    paint();
    return () => cancelAnimationFrame(raf);
  }, [p.status, p.moment, p.second, p.progressRef]);

  const onWaveKey = (e: React.KeyboardEvent) => {
    const cur = p.progressRef.current;
    if (e.key === "ArrowRight") p.onSeek(cur + 1);
    else if (e.key === "ArrowLeft") p.onSeek(cur - 1);
    else if (e.key === "Home") p.onSeek(0);
    else if (e.key === "End") p.onSeek(p.moment.clip);
    else return;
    e.preventDefault();
  };

  return (
<div className="mt-3 flex items-center gap-3">
  <button
    type="button"
    onClick={p.onTogglePlay}
    aria-label={
      p.status === "playing" ? "Pause clip"
      : p.status === "loading" ? "Cancel loading"
      : p.status === "error" ? "Retry clip"
      : "Play clip"
    }
    className={cn(
      "grid h-8 w-10 shrink-0 place-items-center rounded-[13px] text-white outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
      ACCENT_FILL,
    )}
  >
    {p.status === "loading" ? (
      <LoaderCircle size={14} className="animate-spin" aria-hidden="true" />
    ) : p.status === "playing" ? (
      <Pause size={14} aria-hidden="true" />
    ) : p.status === "error" ? (
      <RotateCcw size={14} aria-hidden="true" />
    ) : (
      <Play size={14} aria-hidden="true" />
    )}
  </button>
  {p.status === "error" ? (
    <span className="flex-1 text-xs text-secondary">Clip unavailable — retry</span>
  ) : (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Clip position"
      aria-valuemin={0}
      aria-valuemax={p.moment.clip}
      aria-valuenow={p.second}
      aria-valuetext={`${formatClip(p.second)} of ${formatClip(p.moment.clip)}`}
      onKeyDown={onWaveKey}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const ratio = (e.clientX - r.left) / r.width;
        p.onSeek((document.dir === "rtl" ? 1 - ratio : ratio) * p.moment.clip);
      }}
      className="relative h-7 flex-1 cursor-pointer rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
    >
      {[false, true].map((played) => (
        <span
          key={String(played)}
          ref={played ? playedRef : undefined}
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-between"
          style={played ? { clipPath: "inset(0 100% 0 0)" } : undefined}
        >
          {heights.map((hgt, i) => (
            <motion.span
              key={i}
              animate={{ height: hgt }}
              transition={{ duration: p.reduced ? 0 : 0.24, ease: "easeOut" }}
              className={cn(
                "w-[2px] shrink-0 rounded-full",
                played
                  ? ACCENT_FILL
                  : "bg-[color-mix(in_oklab,var(--foreground)_26%,var(--surface))]",
              )}
            />
          ))}
        </span>
      ))}
    </div>
  )}
  <span className="shrink-0 text-xs text-foreground tabular-nums">
    <bdi dir="ltr">
      {formatClip(p.second)} <span className="text-muted">/ {formatClip(p.moment.clip)}</span>
    </bdi>
  </span>
</div>

  );
}
