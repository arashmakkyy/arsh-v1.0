"use client";

import { forwardRef } from "react";
import type { FocusEvent, InputHTMLAttributes, KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, animate, motion } from "motion/react";
import type { Transition } from "motion/react";
import styles from "./scrub-input.classes";
import { cn } from "./cn";
import { ScrubInputView } from "./scrub-input-view";
import { OVERSHOOT_CAP, SLOP, duration, ease, evaluateScrubExpression, format, rubber, settle, shake, spring } from "./scrub-input-helpers";
import type { ScrubInputChangeDetails } from "./scrub-input-helpers";
import { useScrubInput1 } from "./scrub-input-hook";
import { useScrubInput2 } from "./scrub-input-hook-2";

export { evaluateScrubExpression } from "./scrub-input-helpers";
export type { ScrubInputChangeDetails, ScrubInputSource } from "./scrub-input-helpers";

/**
 * A compact number field for inspectors and property panels. Drag the label sideways to scrub the value (the pointer is locked when the
 * browser allows it, so a long drag never runs out of screen), or click in and type an exact value. Typed entries accept arithmetic such as
 * `12*2` or `(100-24)/2`, and a unit from `units` such as `50%`. Shift scrubs and steps ten times coarser, Alt ten times finer. At `min` and
 * `max` the field strains past the limit with rubber band resistance and springs back on release. Arrow keys step, Enter commits, Escape
 * restores the last value, and a double click on the label restores `resetValue`.
 */
export interface ScrubInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "type" | "size" | "min" | "max" | "step" | "prefix"> {
  /** Text or a 16px icon. Icon labels need `aria-label` so the field keeps an accessible name. */
  label: ReactNode;
  value?: number;
  defaultValue?: number;
  /** Fires for every change, including each step of a scrub. */
  onValueChange?: (value: number, details: ScrubInputChangeDetails) => void;
  /** Fires once when a change settles: a scrub ends, Enter or blur commits typing, or a key step lands. */
  onValueCommit?: (value: number, details: ScrubInputChangeDetails) => void;
  min?: number;
  max?: number;
  /** One step for arrows and scrubbing. Defaults to 1. */
  step?: number;
  /** Step with Alt held. Defaults to a tenth of `step`. */
  fineStep?: number;
  /** Step with Shift held. Defaults to ten times `step`. */
  coarseStep?: number;
  /** Decimal places kept. Defaults to the precision of `fineStep`. */
  precision?: number;
  /** Pointer travel in px for one step while scrubbing. Defaults to 2. */
  pixelsPerStep?: number;
  /** Values wrap around from `max` to `min` instead of stopping, as rotation does. Needs both limits. */
  wrap?: boolean;
  /** The unit shown after the number. With more than one entry in `units`, it becomes a button that cycles them. */
  unit?: string;
  defaultUnit?: string;
  /** Units a typed value may carry, such as ["px", "%"]. Defaults to the current unit. */
  units?: readonly string[];
  onUnitChange?: (unit: string) => void;
  /** Double click the label to return here. */
  resetValue?: number;
  /** Shows how far the value sits between `min` and `max` as a quiet fill. On by default when both limits are set. */
  track?: boolean;
  size?: "sm" | "md";
  /** Locks the pointer while scrubbing when the browser allows it. On by default. */
  pointerLock?: boolean;
  className?: string;
}

export const ScrubInput = forwardRef<HTMLInputElement, ScrubInputProps>(function ScrubInput({
  label, value, defaultValue = 0, onValueChange, onValueCommit, min = -Infinity, max = Infinity, step = 1, fineStep, coarseStep, precision,
  pixelsPerStep = 2, wrap = false, unit: unitProp, defaultUnit, units, onUnitChange, resetValue, track, size = "md", pointerLock = true,
  className, disabled, id: idProp, onFocus, onBlur, onKeyDown, "aria-label": ariaLabel, ...rest
}, forwarded) {
  const { canWrap, coarse, constrain, current, cursorX, cursorY, draft, drag, emit, fill, fine, handleRef, hydrated, id, inputRef, invalid, invalidTimer, latest, lean, modifier, places, reduced, scrubbing, setDraft, setInnerUnit, setInvalid, setModifier, setScrubbing, shellOrigin, shellRef, shellScale, showTrack, strain, suppressClick, unit, unitList } = useScrubInput1({ coarseStep, defaultUnit, defaultValue, fineStep, forwarded, idProp, max, min, onValueChange, onValueCommit, precision, step, track, unitProp, units, value, wrap });

  /** A velocity kick on the strain: the field leans toward the push and springs home. */
  function bump(direction: number, kind: Transition = settle) {
    if (reduced) return;
    animate(strain, 0, { ...kind, velocity: direction * 260 } as Transition);
  }

  function flagInvalid() {
    setInvalid(true);
    window.clearTimeout(invalidTimer.current);
    invalidTimer.current = window.setTimeout(() => setInvalid(false), 900);
    bump(-1, shake);
  }

  function commitDraft(text: string | null = draft) {
    setDraft(null);
    if (text === null) return true;
    if (text.trim() === format(current, places)) return true;
    const parsed = evaluateScrubExpression(text, unitList);
    if (!parsed) { flagInvalid(); return false; }
    let nextUnit = latest.current.unit;
    if (parsed.unit && parsed.unit !== nextUnit) {
      nextUnit = parsed.unit;
      if (unitProp === undefined) setInnerUnit(nextUnit);
      onUnitChange?.(nextUnit);
    }
    const next = constrain(parsed.value);
    if (!canWrap && (parsed.value > max || parsed.value < min)) bump(parsed.value > max ? 1 : -1);
    emit(next, "type", true, nextUnit);
    return true;
  }

  function stepBy(direction: 1 | -1, event: { shiftKey: boolean; altKey: boolean }) {
    const amount = event.shiftKey ? coarse : event.altKey ? fine : step;
    const base = latest.current.current;
    if (!canWrap && ((direction > 0 && base >= max) || (direction < 0 && base <= min))) { bump(direction); return; }
    // Coarse steps land on the coarse grid, so 13 with Shift goes to 20, not 23.
    const snapped = event.shiftKey ? (direction > 0 ? Math.floor(base / amount + 1e-9) + 1 : Math.ceil(base / amount - 1e-9) - 1) * amount : base + direction * amount;
    emit(constrain(snapped), "key", true);
  }

  // ---- Scrubbing ----------------------------------------------------------------------------------------------------------------
  const { endScrub } = useScrubInput2({ drag, emit, handleRef, latest, onValueCommit, reduced, scrubbing, setModifier, setScrubbing, strain, suppressClick });

  function onHandleDown(event: ReactPointerEvent<HTMLLabelElement>) {
    if (disabled || drag.current || (event.pointerType === "mouse" && event.button !== 0)) return;
    event.preventDefault();
    if (draft !== null) commitDraft();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, lastX: event.clientX, travel: 0, raw: latest.current.current, start: latest.current.current, moved: false, locked: false, mouse: event.pointerType === "mouse" };
    cursorX.jump(event.clientX); cursorY.jump(event.clientY);
  }

  function onHandleMove(event: ReactPointerEvent<HTMLLabelElement>) {
    const state = drag.current;
    if (!state || event.pointerId !== state.id) return;
    const locked = document.pointerLockElement === handleRef.current;
    const dx = locked ? event.movementX : event.clientX - state.lastX;
    state.lastX = event.clientX;
    state.travel += dx;
    if (!state.moved) {
      if (Math.abs(state.travel) < SLOP) return;
      state.moved = true;
      inputRef.current?.blur();
      document.documentElement.style.cursor = "ew-resize";
      if (pointerLock && state.mouse && handleRef.current?.requestPointerLock) {
        try {
          const request = handleRef.current.requestPointerLock() as unknown;
          if (request instanceof Promise) request.catch(() => {});
        } catch { /* Pointer lock is optional. */ }
      }
      setScrubbing({ locked: false, mouse: state.mouse });
    }
    if (locked && !state.locked) { state.locked = true; setScrubbing({ locked: true, mouse: true }); }

    // A virtual cursor stands in for the locked pointer and wraps at the window edges, the way long scrubs do in design tools.
    if (locked) {
      const width = window.innerWidth;
      cursorX.jump(((cursorX.get() + dx) % width + width) % width);
    } else { cursorX.jump(event.clientX); cursorY.jump(event.clientY); }

    const amount = event.shiftKey ? coarse : event.altKey ? fine : step;
    const mode = event.shiftKey ? "coarse" : event.altKey ? "fine" : null;
    if (mode !== modifier) setModifier(mode);
    state.raw += (dx / pixelsPerStep) * amount;

    if (!canWrap) {
      const perPx = amount / pixelsPerStep;
      const over = state.raw > max ? (state.raw - max) / perPx : state.raw < min ? (state.raw - min) / perPx : 0;
      // Cap the stored overshoot so reversing starts moving the value again after a short relax, not a long walk back.
      if (Math.abs(over) > OVERSHOOT_CAP) state.raw = (over > 0 ? max : min) + Math.sign(over) * OVERSHOOT_CAP * perPx;
      strain.jump(reduced ? 0 : rubber(Math.max(-OVERSHOOT_CAP, Math.min(OVERSHOOT_CAP, over))));
    }
    const snapped = Math.round(state.raw / amount) * amount;
    const next = constrain(snapped);
    if (next !== latest.current.current) emit(next, "scrub", false);
  }

  function onHandleUp(event: ReactPointerEvent<HTMLLabelElement>) {
    const state = drag.current;
    if (!state || event.pointerId !== state.id) return;
    endScrub(false);
  }

  function onHandleClick(event: ReactMouseEvent<HTMLLabelElement>) {
    if (suppressClick.current) { suppressClick.current = false; event.preventDefault(); return; }
    if (disabled) return;
    event.preventDefault();
    inputRef.current?.focus();
    inputRef.current?.select();
  }

  function onHandleDoubleClick() {
    if (disabled || resetValue === undefined) return;
    emit(constrain(resetValue), "reset", true);
  }

  // ---- Typing -------------------------------------------------------------------------------------------------------------------
  function onInputKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      if (draft !== null && !commitDraft()) return;
      stepBy(event.key === "ArrowUp" ? 1 : -1, event);
      requestAnimationFrame(() => inputRef.current?.select());
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      commitDraft();
      requestAnimationFrame(() => inputRef.current?.select());
      return;
    }
    if (event.key === "Escape" && draft !== null) {
      event.preventDefault();
      event.stopPropagation();
      setDraft(null);
      requestAnimationFrame(() => inputRef.current?.select());
    }
  }

  function onInputFocus(event: FocusEvent<HTMLInputElement>) {
    onFocus?.(event);
    event.currentTarget.select();
  }
  function onInputBlur(event: FocusEvent<HTMLInputElement>) {
    onBlur?.(event);
    commitDraft();
  }

  function cycleUnit() {
    if (unitList.length < 2) return;
    const next = unitList[(unitList.indexOf(unit) + 1) % unitList.length]!;
    if (unitProp === undefined) setInnerUnit(next);
    onUnitChange?.(next);
    latest.current = { ...latest.current, unit: next };
  }

  const text = draft ?? format(current, places);
  const valueText = `${format(current, places)}${unit ? ` ${unit === "%" ? "percent" : unit === "deg" || unit === "°" ? "degrees" : unit}` : ""}`;
  const multiplier = modifier === "coarse" ? `×${format(coarse / step, 2)}` : modifier === "fine" ? `×${format(fine / step, 3)}` : null;
  const labelIsText = typeof label === "string" || typeof label === "number";

  return <ScrubInputView {...{ AnimatePresence, ariaLabel, className, cn, createPortal, current, cursorX, cursorY, cycleUnit, disabled, duration, ease, fill, handleRef, hydrated, id, inputRef, invalid, label, labelIsText, lean, max, min, motion, multiplier, onHandleClick, onHandleDoubleClick, onHandleDown, onHandleMove, onHandleUp, onInputBlur, onInputFocus, onInputKeyDown, reduced, rest, scrubbing, setDraft, shellOrigin, shellRef, shellScale, showTrack, size, spring, styles, text, unit, unitList, valueText }} />;
});

export default ScrubInput;

