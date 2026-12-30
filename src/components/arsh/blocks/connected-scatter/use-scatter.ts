import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import type { ScatterAxis, ScatterPoint, ScatterSeries } from "./types";
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
interface HookArgs {
  series: ScatterSeries[];
  defaultSeries?: string;
  xAxis: ScatterAxis;
  yAxis: ScatterAxis;
  formatValue: (n: number) => string;
  onMonthChange?: (index: number) => void;
  reduced: boolean | null;
  rootRef: RefObject<HTMLElement | null>;
}
export function useScatter({ series, defaultSeries, xAxis, yAxis, formatValue, onMonthChange, reduced, rootRef }: HookArgs) {
  const [seriesId, setSeriesId] = useState(defaultSeries ?? series[0]?.id);
  const active = series.find((s) => s.id === seriesId) ?? series[0];
  const points = useMemo(() => active?.points ?? [], [active]);
  const n = points.length;
  const [display, setDisplay] = useState<ScatterPoint[]>(points);
  const [headT, setHeadT] = useState(0);
  const [month, setMonth] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [settled, setSettled] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const rafRef = useRef(0);
  const headRef = useRef(0);
  const displayRef = useRef(display);
  displayRef.current = display;
  const animateHead = useCallback(
    (to: number, duration: number, done?: () => void) => {
      cancelAnimationFrame(rafRef.current);
      const from = headRef.current;
      if (reduced || duration === 0) {
        headRef.current = to;
        setHeadT(to);
        done?.();
        return;
      }
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const v = from + (to - from) * easeOut(t);
        headRef.current = v;
        setHeadT(v);
        if (t < 1) rafRef.current = requestAnimationFrame(tick);
        else done?.();
      };
      rafRef.current = requestAnimationFrame(tick);
    },
    [reduced],
  );
  const settle = useCallback(
    (index: number, announce = true) => {
      const clamped = Math.max(0, Math.min(n - 1, Math.round(index)));
      setMonth(clamped);
      onMonthChange?.(clamped);
      const pt = points[clamped];
      if (announce && pt && active) {
        setAnnouncement(
          `${active.name}. ${pt.label}: ${xAxis.name} ${formatValue(pt.x)}, ${yAxis.name} ${formatValue(pt.y)}, ${(pt.y / pt.x).toFixed(1)}x.`,
        );
      }
    },
    [n, onMonthChange, points, active, xAxis.name, yAxis.name, formatValue],
  );
  // Intro: head travels every month once the block is in view.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        io.disconnect();
        animateHead(n - 1, reduced ? 0 : 1600, () => {
          setSettled(true);
          setMonth(n - 1);
        });
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const changeSeries = (id: string) => {
    const next = series.find((s) => s.id === id);
    if (!next || id === seriesId) return;
    setSeriesId(id);
    setPlaying(false);
    const from = displayRef.current;
    const to = next.points;
    if (reduced) {
      setDisplay(to);
    } else {
      cancelAnimationFrame(rafRef.current);
      const start = performance.now();
      const tick = (now: number) => {
        const t = easeOut(Math.min(1, (now - start) / 650));
        setDisplay(
          to.map((pt, i) => ({
            label: pt.label,
            x: (from[i]?.x ?? pt.x) + (pt.x - (from[i]?.x ?? pt.x)) * t,
            y: (from[i]?.y ?? pt.y) + (pt.y - (from[i]?.y ?? pt.y)) * t,
          })),
        );
        if (t < 1) rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    }
    const pt = to[month];
    if (pt) {
      setAnnouncement(
        `${next.name}. ${pt.label}: ${xAxis.name} ${formatValue(pt.x)}, ${yAxis.name} ${formatValue(pt.y)}, ${(pt.y / pt.x).toFixed(1)}x.`,
      );
    }
  };
  const togglePlay = () => {
    if (playing) {
      cancelAnimationFrame(rafRef.current);
      setPlaying(false);
      settle(headRef.current);
      return;
    }
    setPlaying(true);
    setSettled(true);
    const from = headRef.current >= n - 1 ? 0 : headRef.current;
    if (from === 0) {
      headRef.current = 0;
      setHeadT(0);
    }
    animateHead(n - 1, reduced ? 0 : (n - 1 - from) * 220, () => {
      setPlaying(false);
      settle(n - 1);
    });
  };
  const pick = (index: number) => {
    setSettled(true);
    animateHead(index, reduced ? 0 : 450, () => settle(index));
  };
  return { active, points, n, display, headT, month, hover, setHover, playing, settled, setSettled, announcement, changeSeries, togglePlay, pick, animateHead, settle, headRef, setHeadT };
}
