import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

const BAR = 3;
const GAP = 2;
const MIN_H = 3;
const MAX_H = 20;
const SAMPLE_MS = 60;

interface WaveformProps {
  levelRef: React.RefObject<number>;
  /** True while listening: samples travel in from the inline end. */
  active: boolean;
}

/**
 * Live level bars. A sample enters every 60ms and each bar eases toward it
 * every frame, written straight to the DOM. Stopping settles the row to dots.
 */
export function Waveform({ levelRef, active }: WaveformProps) {
  const trackRef = useRef<HTMLSpanElement>(null);
  const barsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const [count, setCount] = useState(18);
  const reduced = useReducedMotion();
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const w = track.clientWidth;
      if (w > 0) setCount(Math.max(6, Math.floor((w + GAP) / (BAR + GAP))));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const values = new Array<number>(count).fill(0);
    const targets = new Array<number>(count).fill(0);
    let raf = 0;
    let lastSample = 0;
    let visible = true;
    let running = true;

    const paint = () => {
      barsRef.current.forEach((bar, i) => {
        if (!bar) return;
        const v = values[i] ?? 0;
        bar.style.height = `${MIN_H + v * (MAX_H - MIN_H)}px`;
      });
    };
    paint();

    const frame = (now: number) => {
      if (!running) return;
      if (visible && !document.hidden) {
        if (reduced) {
          const level = activeRef.current ? levelRef.current : 0;
          for (let i = 0; i < count; i += 1) {
            const phase = 0.55 + 0.45 * Math.sin((i / Math.max(1, count - 1)) * Math.PI);
            targets[i] = level * phase;
          }
        } else if (now - lastSample >= SAMPLE_MS) {
          lastSample = now;
          targets.shift();
          targets.push(activeRef.current ? levelRef.current : 0);
        }
        let settled = true;
        for (let i = 0; i < count; i += 1) {
          const target = targets[i] ?? 0;
          values[i] = (values[i] ?? 0) + (target - (values[i] ?? 0)) * 0.32;
          if (Math.abs(target - (values[i] ?? 0)) > 0.004) settled = false;
        }
        paint();
        if (!activeRef.current && settled && values.every((v) => v < 0.01)) {
          raf = 0;
          return;
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const track = trackRef.current;
    const observer = track
      ? new IntersectionObserver(([entry]) => {
          visible = entry?.isIntersecting ?? true;
          if (visible && !raf && running) raf = requestAnimationFrame(frame);
        })
      : undefined;
    if (track && observer) observer.observe(track);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      observer?.disconnect();
    };
  }, [count, levelRef, reduced, active]);

  return (
    <span
      ref={trackRef}
      aria-hidden="true"
      className="flex h-5 min-w-0 flex-1 items-center justify-between"
    >
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          ref={(el) => {
            barsRef.current[i] = el;
          }}
          className="w-[3px] flex-none rounded-full bg-current"
          style={{ height: MIN_H }}
        />
      ))}
    </span>
  );
}
