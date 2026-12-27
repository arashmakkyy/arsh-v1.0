"use client";

import { useCallback, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import { animate, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { decimalsOf, roundTo, spring, useHydrated } from "./scrub-input-helpers";
import type { Drag, ScrubInputSource } from "./scrub-input-helpers";

export function useScrubInput1(params: Record<string, any>) {
  const { coarseStep, defaultUnit, defaultValue, fineStep, forwarded, idProp, max, min, onValueChange, onValueCommit, precision, step, track, unitProp, units, value, wrap } = params;
const uid = useId();
  const id = idProp ?? `scrub-${uid.replace(/[^a-zA-Z0-9-]/g, "")}`;
  const hydrated = useHydrated();
  const reduced = !!useReducedMotion() && hydrated;
  const inputRef = useRef<HTMLInputElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLLabelElement>(null);
  useImperativeHandle(forwarded, () => inputRef.current!, []);

  const fine = fineStep ?? step / 10, coarse = coarseStep ?? step * 10;
  const places = precision ?? Math.max(decimalsOf(step), decimalsOf(fine));
  const canWrap = wrap && Number.isFinite(min) && Number.isFinite(max) && max > min;
  const showTrack = (track ?? true) && Number.isFinite(min) && Number.isFinite(max) && max > min;

  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const [innerUnit, setInnerUnit] = useState(defaultUnit ?? unitProp ?? units?.[0] ?? "");
  const unit = unitProp ?? innerUnit;
  const unitList = units ?? (unit ? [unit] : []);
  const [draft, setDraft] = useState<string | null>(null);
  const [scrubbing, setScrubbing] = useState<null | { locked: boolean; mouse: boolean }>(null);
  const [modifier, setModifier] = useState<"fine" | "coarse" | null>(null);
  const [invalid, setInvalid] = useState(false);

  const latest = useRef({ current, unit });
  useEffect(() => { latest.current = { current, unit }; }, [current, unit]);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const invalidTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(invalidTimer.current), []);

  /** Strain past a limit in px: positive past max, negative past min. It drives the shell stretch and the value's lean. */
  const strain = useMotionValue(0);
  const shellWidth = useMotionValue(160);
  const shellScale = useTransform(() => 1 + Math.abs(strain.get()) / Math.max(1, shellWidth.get()));
  const shellOrigin = useTransform(strain, (s: any) => (s >= 0 ? 0 : 1));
  const lean = useTransform(strain, (s: any) => s * .5);
  const fraction = showTrack ? Math.min(1, Math.max(0, (current - min) / (max - min))) : 0;
  const fill = useMotionValue(fraction);
  const cursorX = useMotionValue(0), cursorY = useMotionValue(0);

  useEffect(() => {
    const node = shellRef.current;
    if (!node) return;
    const observer = new ResizeObserver(() => shellWidth.set(node.offsetWidth));
    observer.observe(node);
    return () => observer.disconnect();
  }, [shellWidth]);

  // The fill follows a drag 1:1 and glides to typed or stepped values.
  useEffect(() => {
    if (reduced || drag.current?.moved) { fill.jump(fraction); return; }
    const controls = animate(fill, fraction, spring.smooth);
    return () => controls.stop();
  }, [fill, fraction, reduced]);

  const emit = useCallback((next: number, source: ScrubInputSource, commit: boolean, nextUnit: any = latest.current.unit) => {
    const changed = next !== latest.current.current;
    if (changed) {
      latest.current = { current: next, unit: nextUnit };
      if (value === undefined) setInner(next);
      onValueChange?.(next, { source, unit: nextUnit });
    }
    if (commit) onValueCommit?.(next, { source, unit: nextUnit });
  }, [onValueChange, onValueCommit, value]);

  const constrain = (next: number) => {
    const rounded = roundTo(next, places);
    if (canWrap) { const span = max - min; return roundTo(((rounded - min) % span + span) % span + min, places); }
    return Math.min(max, Math.max(min, rounded));
  };
  return { canWrap, coarse, constrain, current, cursorX, cursorY, draft, drag, emit, fill, fine, handleRef, hydrated, id, inputRef, invalid, invalidTimer, latest, lean, modifier, places, reduced, scrubbing, setDraft, setInnerUnit, setInvalid, setModifier, setScrubbing, shellOrigin, shellRef, shellScale, showTrack, strain, suppressClick, unit, unitList };
}

