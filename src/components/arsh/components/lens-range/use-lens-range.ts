import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { clamp, magnetOffset, snapValue } from "./engine";
import { createLoop, spring, type AnimState, type LoopState } from "./loop";
import type { LensEls } from "./paint";
import type { LensRangeProps } from "./types";

const INSET = 14;

export function useLensRange(props: LensRangeProps) {
  const {
    min = 0, max = 100, step = 1, presets = [], magnet = 16,
    minStepsBetweenThumbs = 0, disabled = false,
  } = props;
  const span = max - min;
  const largeStep = props.largeStep ?? Math.max(step, Math.round(span / 10 / step) * step);
  const [internal, setInternal] = useState<[number, number]>(
    () => props.defaultValue ?? [min + span / 4, min + (3 * span) / 4],
  );
  const value = props.value ?? internal;
  const [rootW, setRootW] = useState(442);
  const [dirSign, setDirSign] = useState<1 | -1>(1);
  const [dragThumb, setDragThumb] = useState(-1);
  const [hoverThumb, setHoverThumb] = useState(-1);
  const [focusThumb, setFocusThumb] = useState(-1);
  const [textW, setTextW] = useState<[number, number, number]>([32, 32, 72]);
  const [presetWidths, setPresetWidths] = useState<number[]>([]);

  const rootRef = useRef<HTMLDivElement>(null);
  const scaleRef = useRef<HTMLDivElement>(null);
  const els = useRef<LensEls>({
    ticks: [], ticksOn: [], knobs: [], caps: [], mids: [], bridge: null,
    pointers: [], texts: [], fill: null, dots: [], presetBtns: [],
  }).current;
  const anim = useRef<AnimState>({
    thumb: [spring(0), spring(0)], bubble: [spring(0), spring(0)],
    bubbleW: [spring(54), spring(54)], fuse: spring(0),
    strength: [spring(0), spring(0)], pulse: presets.map(() => spring(1)),
    heldPreset: -1, dragVisual: null, fused: false, ready: false,
  }).current;
  const stateRef = useRef<LoopState>({ value, rootW, dragThumb, hoverThumb, focusThumb, textW, presetWidths });
  stateRef.current = { value, rootW, dragThumb, hoverThumb, focusThumb, textW, presetWidths };
  const dirSignRef = useRef<1 | -1>(1);
  const presetCentersRef = useRef<number[]>([]);
  const reducedRef = useRef(false);

  const innerW = Math.max(0, rootW - INSET * 2);
  const tickCount = Math.max(2, Math.round(innerW / 7) + 1);
  const valueToAxis = useCallback(
    (v: number) => (span === 0 ? 0 : ((v - min) / span) * Math.max(0, rootW - INSET * 2)),
    [min, span, rootW],
  );

  const presetCenters = useMemo(() => {
    const centers = presets.map((p) => INSET + valueToAxis(p.value));
    const widths = presets.map((_, i) => presetWidths[i] ?? 48);
    for (let i = 0; i < centers.length; i++) {
      centers[i] = clamp(centers[i]!, widths[i]! / 2, Math.max(widths[i]! / 2, rootW - widths[i]! / 2));
      if (i > 0) centers[i] = Math.max(centers[i]!, centers[i - 1]! + (widths[i - 1]! + widths[i]!) / 2 + 8);
    }
    return centers;
  }, [presets, presetWidths, rootW, valueToAxis]);
  presetCentersRef.current = presetCenters;

  const loop = useMemo(
    () => createLoop({
      anim, els, stateRef, dirSignRef, presetCentersRef, reducedRef,
      min, span, presetCount: presets.length,
    }),
    [anim, els, min, presets.length, span],
  );
  const { wake } = loop;

  const setThumb = useCallback(
    (index: number, raw: number, exact: boolean, commitNow: boolean) => {
      const cur = stateRef.current.value;
      const gap = minStepsBetweenThumbs * step;
      const snapped = exact ? raw : snapValue(raw, min, step);
      const applied = clamp(snapped, index === 0 ? min : cur[0] + gap, index === 0 ? cur[1] - gap : max);
      const next: [number, number] = index === 0 ? [applied, cur[1]] : [cur[0], applied];
      if (next[0] !== cur[0] || next[1] !== cur[1] || commitNow) {
        if (!props.value) setInternal(next);
        props.onValueChange?.(next);
        if (commitNow) props.onValueCommit?.(next);
      }
      return applied;
    },
    [max, min, minStepsBetweenThumbs, props, step],
  );

  useEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      setRootW(root.clientWidth);
      const rtl = getComputedStyle(root).direction === "rtl";
      dirSignRef.current = rtl ? -1 : 1;
      setDirSign(rtl ? -1 : 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    const io = new IntersectionObserver(() => wake());
    io.observe(root);
    return () => { ro.disconnect(); io.disconnect(); loop.stop(); };
  }, [loop, wake]);

  useEffect(() => { wake(); }, [value, rootW, textW, presetWidths, hoverThumb, focusThumb, dragThumb, wake]);

  const axisFromEvent = (e: React.PointerEvent) => {
    const rect = scaleRef.current!.getBoundingClientRect();
    const x = dirSignRef.current === 1 ? e.clientX - rect.left : rect.right - e.clientX;
    return clamp(x, 0, rect.width);
  };

  const applyDrag = (index: number, axis: number) => {
    let held = -1;
    let visual = axis;
    if (magnet > 0) {
      presets.forEach((p, i) => {
        const presetAxis = valueToAxis(p.value);
        if (Math.abs(axis - presetAxis) < magnet) {
          held = i;
          visual = presetAxis + magnetOffset(axis - presetAxis, magnet);
        }
      });
    }
    if (held >= 0 && held !== anim.heldPreset && !reducedRef.current) {
      const pulse = anim.pulse[held];
      if (pulse) { pulse.x = 1.18; pulse.v = 0; }
      navigator.vibrate?.(8);
    }
    anim.heldPreset = held;
    anim.dragVisual = visual;
    if (held >= 0) setThumb(index, presets[held]!.value, true, false);
    else setThumb(index, min + (axis / Math.max(1, innerW)) * span, false, false);
    wake();
  };

  const onScalePointerDown = (e: React.PointerEvent) => {
    if (disabled || e.button !== 0) return;
    const axis = axisFromEvent(e);
    const valueX = [valueToAxis(value[0]), valueToAxis(value[1])];
    const index = Math.abs(axis - valueX[0]!) <= Math.abs(axis - valueX[1]!) ? 0 : 1;
    setDragThumb(index);
    scaleRef.current?.setPointerCapture(e.pointerId);
    els.knobs[index]?.focus({ preventScroll: true });
    applyDrag(index, axis);
  };
  const onScalePointerMove = (e: React.PointerEvent) => {
    if (disabled) return;
    const axis = axisFromEvent(e);
    if (dragThumb >= 0) { applyDrag(dragThumb, axis); return; }
    const valueX = [valueToAxis(value[0]), valueToAxis(value[1])];
    const near = [0, 1].find((i) => Math.abs(axis - valueX[i]!) <= 22);
    setHoverThumb(near ?? -1);
  };
  const endDrag = (e: React.PointerEvent) => {
    if (dragThumb < 0) return;
    setDragThumb(-1);
    anim.dragVisual = null;
    anim.heldPreset = -1;
    props.onValueCommit?.(stateRef.current.value);
    try { scaleRef.current?.releasePointerCapture(e.pointerId); } catch { /* already released */ }
    wake();
  };

  const onKnobKeyDown = (index: number) => (e: React.KeyboardEvent) => {
    if (disabled) return;
    const cur = value[index]!;
    const dir = dirSignRef.current;
    const amount = e.shiftKey ? largeStep : step;
    let next: number | null = null;
    if (e.key === "ArrowRight") next = cur + dir * amount;
    else if (e.key === "ArrowLeft") next = cur - dir * amount;
    else if (e.key === "ArrowUp") next = cur + amount;
    else if (e.key === "ArrowDown") next = cur - amount;
    else if (e.key === "PageUp") next = cur + largeStep;
    else if (e.key === "PageDown") next = cur - largeStep;
    else if (e.key === "Home") next = min;
    else if (e.key === "End") next = max;
    if (next === null) return;
    e.preventDefault();
    setThumb(index, next, false, true);
  };

  const choosePreset = (index: number) => {
    if (disabled) return;
    const target = presets[index]!.value;
    const thumb = Math.abs(target - value[0]) <= Math.abs(target - value[1]) ? 0 : 1;
    setThumb(thumb, target, true, true);
    const pulse = anim.pulse[index];
    if (!reducedRef.current && pulse) { pulse.x = 1.18; pulse.v = 0; }
    wake();
  };

  return {
    value, rootW, innerW, tickCount, dirSign, dragThumb, els, rootRef, scaleRef,
    setTextWidths: (w: [number, number, number]) =>
      setTextW((prev) => (prev.join() === w.join() ? prev : w)),
    setPresetWidths: (w: number[]) =>
      setPresetWidths((prev) => (prev.join() === w.join() ? prev : w)),
    presetCenters, onScalePointerDown, onScalePointerMove, endDrag, onKnobKeyDown,
    onKnobFocus: (i: number) => setFocusThumb(i),
    onKnobBlur: () => setFocusThumb(-1),
    onScalePointerLeave: () => setHoverThumb(-1),
    choosePreset, valueToAxis,
  };
}
