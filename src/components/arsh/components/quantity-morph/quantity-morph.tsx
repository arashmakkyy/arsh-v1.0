"use client";

import { useId, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { RollingDigits } from "./digits";
import type { QuantityMorphProps } from "./types";
import { MORPH, fill, useQuantity } from "./use-quantity";

export type { QuantityMorphLabels, QuantityMorphProps } from "./types";
export { DEFAULT_LABELS } from "./types";

const ACCENT_TEXT =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(calc(l + 0.17), 0.72)) c h))";

/**
 * An Add button that grows into a quantity stepper while its plus stays
 * under your finger. Right-align it in its row: the pill grows toward
 * the leading edge, so the plus never moves.
 */
export function QuantityMorph(props: QuantityMorphProps) {
  const { min = 1, max = 10, step = 1, removable = true, name = "",
    addLabel = "Add", size = "md", disabled = false, className, style } = props;
  const { labels, reduced, value, open, atMin, atMax, rootRef, faceRef,
    addRef, valueRef, width, lean, note, announcement, rtl, add, remove,
    change, jump } = useQuantity(props);
  const rangeId = useId();

  const onKeyDown = (event: KeyboardEvent) => {
    const inc = rtl ? "ArrowLeft" : "ArrowRight";
    const dec = rtl ? "ArrowRight" : "ArrowLeft";
    const actions: Record<string, () => void> = {
      ArrowUp: () => change(step),
      [inc]: () => change(step),
      ArrowDown: () => change(-step),
      [dec]: () => change(-step),
      PageUp: () => change(step * 5),
      PageDown: () => change(-step * 5),
      Home: () => jump(min),
      End: () => jump(max),
      Delete: () => removable && remove(),
      Backspace: () => removable && remove(),
    };
    const action = actions[event.key];
    if (action) {
      event.preventDefault();
      action();
    }
  };

  const cell =
    size === "sm" ? "h-8 w-8 max-[480px]:h-11 max-[480px]:w-11" : "h-11 w-11";
  const height = size === "sm" ? "h-8 max-[480px]:h-11" : "h-11";
  const iconSize = size === "sm" ? 16 : 18;
  const digits = String(Math.max(max, min)).length;
  const faceTransition = pickTransition(reduced, MORPH);
  const disc =
    "pointer-events-none absolute inset-[3px] rounded-full bg-surface-muted opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-active:opacity-100";
  const stepButton =
    "group relative grid shrink-0 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-50";

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={fill(labels.quantity, { name }).trim()}
      className={`relative inline-flex shrink-0 font-sans ${className ?? ""}`}
      style={style}
    >
      <AnimatePresence>
        {note && (
          <motion.span
            key={note.key}
            aria-hidden="true"
            initial={{ opacity: 0, y: 4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 2, scale: 0.98 }}
            transition={pickTransition(reduced, motionTokens.spring.snappy)}
            className="absolute bottom-full end-0 z-10 mb-2 whitespace-nowrap rounded-full bg-surface-raised px-2.5 py-1.5 text-xs leading-[1.2] text-secondary shadow-[0_8px_24px_-8px_oklch(0%_0_0/0.1),0_1px_3px_oklch(0%_0_0/0.035)] ring-1 ring-border-subtle"
          >
            <bdi>{note.text}</bdi>
          </motion.span>
        )}
      </AnimatePresence>

      <motion.div
        style={{ width }}
        className={`relative flex justify-end overflow-visible ${height} ${
          disabled ? "opacity-50" : ""
        }`}
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-border bg-surface-raised"
        />
        <AnimatePresence initial={false} mode="popLayout">
          {open ? (
            <motion.div
              key="stepper"
              ref={faceRef}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={faceTransition}
              className="relative flex items-center"
            >
              <motion.button
                type="button"
                tabIndex={-1}
                disabled={disabled}
                aria-label={fill(
                  atMin && removable ? labels.remove : labels.decrease,
                  { name },
                )}
                onClick={() => change(-step)}
                initial={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 0, x: rtl ? -20 : 20, scale: 0.6 }
                }
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={faceTransition}
                className={`${stepButton} ${cell} ${
                  atMin && removable ? "text-danger" : "text-foreground"
                }`}
              >
                <span aria-hidden="true" className={disc} />
                <span className="relative grid size-4 place-items-center">
                  <AnimatePresence initial={false} mode="popLayout">
                    <motion.span
                      key={atMin && removable ? "trash" : "minus"}
                      initial={{ opacity: 0, rotate: -70, scale: 0.7 }}
                      animate={{ opacity: 1, rotate: 0, scale: 1 }}
                      exit={{ opacity: 0, rotate: 70, scale: 0.7 }}
                      transition={pickTransition(reduced, motionTokens.spring.snappy)}
                      className="grid place-items-center"
                    >
                      {atMin && removable ? (
                        <Trash2 size={iconSize} strokeWidth={1.5} aria-hidden="true" />
                      ) : (
                        <Minus size={iconSize} strokeWidth={1.5} aria-hidden="true" />
                      )}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </motion.button>

              <motion.span
                ref={valueRef}
                role="spinbutton"
                tabIndex={disabled ? -1 : 0}
                aria-label={fill(labels.quantity, { name }).trim()}
                aria-valuenow={value}
                aria-valuemin={min}
                aria-valuemax={max}
                aria-describedby={rangeId}
                onKeyDown={onKeyDown}
                animate={lean}
                style={{ minWidth: `calc(${digits}ch + 0.625rem)` }}
                className={`relative grid place-items-center rounded-lg font-medium tabular-nums text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                  size === "sm" ? "text-sm leading-none" : "text-[15px] leading-none"
                } ${height}`}
              >
                <motion.span
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={faceTransition}
                >
                  <RollingDigits value={value} />
                </motion.span>
              </motion.span>

              <button
                type="button"
                tabIndex={-1}
                disabled={disabled}
                aria-disabled={atMax || undefined}
                aria-label={fill(labels.increase, { name })}
                onClick={() => change(step)}
                style={atMax ? undefined : { color: ACCENT_TEXT }}
                className={`${stepButton} ${cell} ${atMax ? "text-foreground" : ""}`}
              >
                <span aria-hidden="true" className={disc} />
                <Plus
                  size={iconSize}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="relative"
                />
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="add"
              ref={faceRef}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={faceTransition}
              className="relative flex items-center"
            >
              <button
                ref={addRef}
                type="button"
                disabled={disabled}
                aria-label={`${addLabel} ${name}`.trim()}
                onClick={add}
                style={{ color: ACCENT_TEXT }}
                className={`flex items-center gap-2 rounded-full font-medium leading-none outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-50 ${
                  size === "sm"
                    ? "h-8 px-3 text-[13px] max-[480px]:h-11"
                    : "h-11 px-3.5 text-sm"
                }`}
              >
                <motion.span
                  initial={
                    reduced
                      ? { opacity: 0 }
                      : { opacity: 0, x: rtl ? 8 : -8, filter: "blur(3px)" }
                  }
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  transition={faceTransition}
                >
                  <bdi>{addLabel}</bdi>
                </motion.span>
                <Plus size={iconSize} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <span id={rangeId} className="sr-only">
        {fill(removable ? labels.rangeRemovable : labels.range, { min, max })}
      </span>
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
