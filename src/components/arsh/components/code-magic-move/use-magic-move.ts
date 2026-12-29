"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { changedLines, lineDiff, pairTokens, tokenize } from "./tokenize";
import { defaultHighlights } from "./sample-data";
import type { CodeMagicMoveProps, CodeMagicMoveStep } from "./types";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function useMagicMove(
  steps: CodeMagicMoveStep[],
  opts: Pick<CodeMagicMoveProps, "value" | "defaultValue" | "onValueChange" | "autoPlay" | "interval" | "speed" | "paused">,
) {
  const { value, defaultValue = 0, onValueChange, autoPlay = true, interval = 3.2, speed = 1, paused = false } = opts;
  const [inner, setInner] = useState(defaultValue);
  const index = Math.min(steps.length - 1, Math.max(0, value ?? inner));
  const [anim, setAnim] = useState({ from: index, to: index });
  const [progress, setProgress] = useState(1);
  const [playing, setPlaying] = useState(autoPlay);
  const [hover, setHover] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [width, setWidth] = useState(0);
  const [rubber, setRubber] = useState(0);
  const rootRef = useRef<HTMLElement>(null);
  const rafRef = useRef(0);
  const scrubRef = useRef<{ x: number; t: number; dx: number; active: boolean } | null>(null);
  const reduced = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  const parsed = useMemo(() => steps.map((s) => tokenize(s.code)), [steps]);
  const items = useMemo(() => pairTokens(parsed[anim.from]!.tokens, parsed[anim.to]!.tokens), [parsed, anim]);
  const counts = useMemo(
    () => (index === 0 ? { added: 0, removed: 0 } : lineDiff(steps[index - 1]!.code, steps[index]!.code)),
    [steps, index],
  );
  const highlights = useMemo(() => {
    const known = defaultHighlights.get(steps[anim.to]!);
    if (known) return known;
    return anim.to === 0 ? [] : changedLines(steps[anim.to - 1]!.code, steps[anim.to]!.code);
  }, [steps, anim.to]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const runTo = useCallback(
    (from: number, to: number, startProgress = 0) => {
      cancelAnimationFrame(rafRef.current);
      setAnim({ from, to });
      if (reduced || from === to) {
        setProgress(1);
        return;
      }
      const dur = Math.min(1400, 900 + 40 * Math.abs(parsed[to]!.lines - parsed[from]!.lines)) / speed;
      const t0 = performance.now() - startProgress * dur;
      const tick = (now: number) => {
        const p = clamp01((now - t0) / dur);
        setProgress(p);
        if (p < 1) rafRef.current = requestAnimationFrame(tick);
      };
      setProgress(startProgress);
      rafRef.current = requestAnimationFrame(tick);
    },
    [parsed, reduced, speed],
  );

  const goTo = useCallback(
    (next: number, manual = true) => {
      const target = Math.min(steps.length - 1, Math.max(0, next));
      if (target === index && progress >= 1) return;
      if (manual) setPlaying(false);
      if (value === undefined) setInner(target);
      onValueChange?.(target);
      if (manual) {
        const d = target === 0 ? { added: 0, removed: 0 } : lineDiff(steps[target - 1]!.code, steps[target]!.code);
        setAnnounce(`${steps[target]!.title}. ${d.added} lines added, ${d.removed} removed.`);
      }
      runTo(index, target);
    },
    [index, onValueChange, progress, runTo, steps, value],
  );

  useEffect(() => {
    if (value !== undefined && value !== anim.to) runTo(anim.to, value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  useEffect(() => {
    if (!playing || paused || hover || reduced || progress < 1 || steps.length < 2) return;
    const id = setTimeout(() => goTo((index + 1) % steps.length, false), interval * 1000);
    return () => clearTimeout(id);
  }, [playing, paused, hover, reduced, progress, index, interval, goTo, steps.length]);

  const drag = {
    onPointerDown: (e: React.PointerEvent) => {
      scrubRef.current = { x: e.clientX, t: performance.now(), dx: 0, active: false };
    },
    onPointerMove: (e: React.PointerEvent) => {
      const s = scrubRef.current;
      if (!s) return;
      const rtl = rootRef.current?.closest("[dir='rtl']") != null;
      const dx = (e.clientX - s.x) * (rtl ? -1 : 1);
      s.dx = dx;
      if (!s.active && Math.abs(dx) > 6) s.active = true;
      if (!s.active) return;
      const target = dx < 0 ? index + 1 : index - 1;
      if (target < 0 || target >= steps.length) {
        setRubber(dx * 0.22);
        return;
      }
      cancelAnimationFrame(rafRef.current);
      setAnim({ from: index, to: target });
      setProgress(clamp01(Math.abs(dx) / 240));
    },
    onPointerUp: () => {
      const s = scrubRef.current;
      scrubRef.current = null;
      setRubber(0);
      if (!s?.active) return;
      setPlaying(false);
      const velocity = Math.abs(s.dx) / Math.max(1, performance.now() - s.t);
      if (anim.to !== index && (progress > 0.33 || velocity > 0.45)) {
        if (value === undefined) setInner(anim.to);
        onValueChange?.(anim.to);
        runTo(index, anim.to, progress);
      } else if (anim.to !== index) {
        runTo(anim.to, index, 1 - progress);
      }
    },
  };

  return {
    index, anim, progress, playing, setPlaying, hover, setHover, announce, width, rubber,
    rootRef, reduced, parsed, items, counts, highlights, goTo, drag,
    maxLines: Math.max(...parsed.map((p) => p.lines)),
    maxCol: Math.max(...parsed.map((p) => p.maxCol)),
  };
}
