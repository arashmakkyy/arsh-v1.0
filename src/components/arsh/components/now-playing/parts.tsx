import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { formatTime } from "./types";
/** Three small level bars that dance while a track plays and rest while paused. */
export function NowPlayingLevels({
  playing,
  className,
}: {
  playing: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const rest = [4.2, 8.4, 5.9];
  const dance = [
    [4, 11, 6, 13, 5, 4],
    [9, 5, 14, 7, 12, 9],
    [6, 13, 4, 10, 6, 6],
  ];
  return (
    <span
      aria-hidden="true"
      className={`flex h-[14px] w-[13px] items-end gap-[2px] ${className ?? ""}`}
    >
      {rest.map((height, i) => (
        <motion.span
          key={i}
          className="w-[3px] rounded-full bg-foreground"
          initial={false}
          animate={{
            height: playing && !reduced ? dance[i] : height,
          }}
          transition={
            playing && !reduced
              ? {
                  duration: 0.9 + i * 0.17,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : pickTransition(reduced, motionTokens.spring.snappy)
          }
        />
      ))}
    </span>
  );
}
const BARS = [
  8.7, 7.5, 16.2, 9.1, 21, 16, 14.9, 19.1, 26.7, 26, 20.6, 21.9, 20.1, 30.8,
  19.1, 29.6, 18.1, 23, 32, 23, 16.3, 19.2, 25.2, 21.5, 20.5, 19.1, 32.8,
  18.8, 26, 26.5, 30.9, 33.8, 20.4, 26.5, 19.7, 22.9, 22.4, 21.3, 23.7, 20.8,
  19.3, 12.6, 17.3, 12.1, 16.8, 19.4, 12.9, 10.7, 7, 11.1, 6.5, 5.7, 7.9, 7.3,
];
export function Waveform({
  time,
  duration,
  label,
  onScrub,
  onSeek,
}: {
  time: number;
  duration: number;
  label: string;
  onScrub: (seconds: number | null) => void;
  onSeek: (seconds: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [width, setWidth] = useState(302);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(() =>
      setWidth(el.getBoundingClientRect().width),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const reduced = useReducedMotion();
  const ratio = duration > 0 ? Math.min(1, Math.max(0, time / duration)) : 0;
  const secondsAt = (clientX: number) => {
    const el = ref.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const rtl = getComputedStyle(el).direction === "rtl";
    const x = rtl ? rect.right - clientX : clientX - rect.left;
    return Math.min(duration, Math.max(0, (x / rect.width) * duration));
  };
  const keySeek = (next: number) => {
    const clamped = Math.min(duration, Math.max(0, next));
    onScrub(clamped);
    onSeek(clamped);
    onScrub(null);
  };
  const bars = (played: boolean) => (
    <span className="flex h-full items-center justify-between" aria-hidden="true">
      {BARS.map((height, i) => (
        <span
          key={i}
          className={`w-[3.6px] shrink-0 rounded-full ${
            played
              ? "bg-accent dark:bg-[oklch(from_var(--accent)_max(l,min(calc(l+0.08),0.63))_c_h)]"
              : "bg-foreground/16"
          }`}
          style={{ height }}
        />
      ))}
    </span>
  );
  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={Math.round(duration)}
      aria-valuenow={Math.round(time)}
      aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
      className="relative h-11 cursor-pointer touch-pan-y rounded-md outline-none focus-visible:ring-2 focus-visible:ring-accent sm:h-9"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        setDragging(true);
        onScrub(secondsAt(event.clientX));
      }}
      onPointerMove={(event) => {
        if (dragging) onScrub(secondsAt(event.clientX));
      }}
      onPointerUp={(event) => {
        if (!dragging) return;
        setDragging(false);
        onSeek(secondsAt(event.clientX));
        onScrub(null);
      }}
      onPointerCancel={() => {
        setDragging(false);
        onScrub(null);
      }}
      onKeyDown={(event) => {
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
        const step =
          event.key === "ArrowRight" || event.key === "ArrowUp"
            ? rtl && event.key === "ArrowRight"
              ? -5
              : 5
            : event.key === "ArrowLeft" || event.key === "ArrowDown"
              ? rtl && event.key === "ArrowLeft"
                ? 5
                : -5
              : event.key === "PageUp"
                ? 30
                : event.key === "PageDown"
                  ? -30
                  : null;
        if (step !== null) {
          event.preventDefault();
          keySeek(time + step);
        } else if (event.key === "Home") {
          event.preventDefault();
          keySeek(0);
        } else if (event.key === "End") {
          event.preventDefault();
          keySeek(duration);
        }
      }}
    >
      <motion.span
        className="absolute inset-0 block"
        animate={{ scaleY: dragging && !reduced ? 1.18 : 1 }}
        transition={pickTransition(reduced, motionTokens.spring.snappy)}
      >
        {bars(false)}
        <span
          className="absolute inset-y-0 start-0 block overflow-hidden"
          style={{ width: `${ratio * 100}%` }}
        >
          <span className="block h-full" style={{ width, maxWidth: "none" }}>
            {bars(true)}
          </span>
        </span>
      </motion.span>
    </div>
  );
}
export function PlayButton({
  playing,
  label,
  size,
  onClick,
}: {
  playing: boolean;
  label: string;
  size: 44 | 52;
  onClick: () => void;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.button
      type="button"
      dir="ltr"
      aria-label={label}
      onClick={onClick}
      whileTap={reduced ? undefined : { scale: 0.94 }}
      transition={motionTokens.spring.snappy}
      className={`grid shrink-0 place-items-center rounded-full bg-accent text-[oklch(100%_0_0)] outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 dark:bg-[oklch(from_var(--accent)_max(l,min(calc(l+0.08),0.63))_c_h)] ${
        size === 52 ? "size-[52px]" : "size-11"
      }`}
    >
      {playing ? (
        <Pause size={size === 52 ? 20 : 17} strokeWidth={1.5} />
      ) : (
        <Play size={size === 52 ? 20 : 17} strokeWidth={1.5} className="ms-0.5" />
      )}
    </motion.button>
  );
}
export function SkipButton({
  direction,
  label,
  onClick,
  className,
}: {
  direction: "previous" | "next";
  label: string;
  onClick: () => void;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const Icon = direction === "previous" ? SkipBack : SkipForward;
  return (
    <motion.button
      type="button"
      dir="ltr"
      aria-label={label}
      onClick={onClick}
      whileTap={reduced ? undefined : { scale: 0.92 }}
      transition={motionTokens.spring.snappy}
      className={`grid size-11 shrink-0 place-items-center rounded-full text-muted outline-none transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent ${className ?? ""}`}
    >
      <Icon size={20} strokeWidth={1.5} />
    </motion.button>
  );
}
