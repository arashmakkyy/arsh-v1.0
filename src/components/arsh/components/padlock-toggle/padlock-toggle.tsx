"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import { animate, motion, useAnimationControls, useMotionValue } from "motion/react";
import { useReducedMotion, useSpring, useTransform } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { LockArt } from "./lock-art";
import { PadlockCaption } from "./caption";
import type { PadlockToggleProps } from "./types";

export type { PadlockToggleProps } from "./types";

/**
 * A privacy switch drawn as a polished steel padlock. Push the shackle
 * down or tap it: the shackle snaps into the body, the keyhole lights up
 * in the accent and the label rolls from Public to Private.
 */
export function PadlockToggle(props: PadlockToggleProps) {
  const { checked, defaultChecked = false, onCheckedChange, onSnap } = props;
  const { onLabel = "Private", offLabel = "Public", label, size = 132 } = props;
  const { name, haptics = true, disabled = false, accent, className, style } = props;
  const onDescription = props.onDescription ?? "Only you and invited members can open it";
  const offDescription = props.offDescription ?? "Anyone with the link can view";
  const reduced = useReducedMotion() ?? false;
  const [inner, setInner] = useState(defaultChecked);
  const locked = checked ?? inner;
  const [pressed, setPressed] = useState(false);
  const [sheenLit, setSheenLit] = useState(0.42);
  const [pulseKey, setPulseKey] = useState(0);
  const descId = useId();
  const bodyControls = useAnimationControls();

  const progress = useMotionValue(locked ? 1 : 0);
  const shackleY = useTransform(progress, [0, 1], [-35, 0]);
  const shackleRotate = useTransform(progress, [0, 1], [-7.5, 0]);
  const shackleScaleX = useTransform(progress, [0, 1], [0.97, 1]);
  const dragRaw = useMotionValue(0);
  const dragY = useSpring(dragRaw, { stiffness: 520, damping: 34, mass: 0.7 });
  const glow = useMotionValue(locked ? 0.92 : 0);
  const sheenX = useSpring(locked ? 42 : 84, { stiffness: 120, damping: 22, mass: 0.8 });

  const snapRef = useRef(onSnap);
  snapRef.current = onSnap;
  const firstRef = useRef(true);
  useEffect(() => {
    if (firstRef.current) {
      firstRef.current = false;
      return;
    }
    const target = locked ? 1 : 0;
    const controls = animate(
      progress,
      target,
      reduced
        ? { duration: 0.15, ease: motionTokens.ease.standard }
        : { type: "spring", stiffness: locked ? 300 : 380, damping: locked ? 19 : 16, mass: 1 },
    );
    const glowControls = animate(glow, locked ? [0, 1, 0.92] : 0, {
      duration: reduced ? 0.15 : 0.55, ease: motionTokens.ease.standard });
    if (locked) setPulseKey((k) => k + 1);
    if (!reduced) {
      void bodyControls.start(
        locked
          ? { y: [0, 2.6, -1.6, 0], scaleY: [1, 0.984, 1.008, 1] }
          : { y: [0, -1.8, 0.8, 0], scaleY: [1, 1.01, 0.994, 1] },
        { duration: 0.55, delay: locked ? 0.16 : 0.05, ease: motionTokens.ease.standard },
      );
    }
    let snapped = false;
    const unsub = progress.on("change", (v) => {
      if (!snapped && Math.abs(v - target) < 0.06) {
        snapped = true;
        snapRef.current?.(locked);
        if (haptics && typeof navigator !== "undefined") navigator.vibrate?.(12);
      }
    });
    sheenX.set(locked ? 42 : 84);
    return () => {
      controls.stop();
      glowControls.stop();
      unsub();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locked]);

  // Idle breathing of the lit keyhole.
  useEffect(() => {
    if (!locked || reduced) return;
    const controls = animate(glow, [0.92, 0.78, 0.92], {
      duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: 0.7 });
    return () => controls.stop();
  }, [locked, reduced, glow]);

  const request = useCallback(
    (next: boolean) => {
      if (disabled || next === locked) return;
      if (checked === undefined) setInner(next);
      onCheckedChange?.(next);
    },
    [disabled, locked, checked, onCheckedChange],
  );

  const dragRef = useRef<{ startY: number; lastY: number; lastT: number; vel: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (disabled) return;
    dragRef.current = { startY: e.clientY, lastY: e.clientY, lastT: performance.now(), vel: 0, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
    setPressed(true);
  };
  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!dragRef.current) {
      sheenX.set(((e.clientX - rect.left) / rect.width) * 132 - 24);
      setSheenLit(0.85);
      return;
    }
    const d = dragRef.current;
    const now = performance.now();
    d.vel = (e.clientY - d.lastY) / Math.max(1, now - d.lastT);
    d.lastY = e.clientY;
    d.lastT = now;
    const dy = ((e.clientY - d.startY) / rect.width) * 132;
    if (Math.abs(dy) > 5) d.moved = true;
    // Open shackle follows the finger down; locked gives a little up.
    dragRaw.set(locked ? Math.max(-9, Math.min(0, dy * 0.45)) : Math.max(0, Math.min(34, dy)));
  };
  const endDrag = () => {
    const d = dragRef.current;
    dragRef.current = null;
    setPressed(false);
    if (!d) return;
    const dy = dragRaw.get();
    suppressClick.current = d.moved;
    if (!locked && (dy > 17 || d.vel > 0.55)) request(true);
    else if (locked && (dy < -5 || d.vel < -0.45)) request(false);
    dragRaw.set(0);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === " ") {
      e.preventDefault();
      if (!e.repeat) setPressed(true);
    } else if (e.key === "Enter") {
      e.preventDefault();
      request(!locked);
    }
  };
  const onKeyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === " ") {
      e.preventDefault();
      setPressed(false);
      request(!locked);
    }
  };

  const wordTransition = pickTransition(reduced, { type: "spring", stiffness: 380, damping: 30, mass: 0.9 });
  const description = locked ? onDescription : offDescription;
  const showDesc = onDescription !== "" || offDescription !== "";

  return (
    <div
      className={`flex w-full flex-col items-center ${className ?? ""}`}
      style={
        {
          "--pad-accent": accent ?? "var(--accent)",
          "--pad-w": `min(${size}px, 56%)`,
          ...style,
        } as CSSProperties
      }
    >
      {name ? <input type="hidden" name={name} value={locked ? "on" : ""} /> : null}
      <motion.button
        type="button"
        role="switch"
        aria-checked={locked}
        aria-label={label ?? onLabel}
        aria-describedby={showDesc ? descId : undefined}
        disabled={disabled}
        onClick={() => {
          if (suppressClick.current) {
            suppressClick.current = false;
            return;
          }
          request(!locked);
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={() => setSheenLit(0.42)}
        onFocus={() => setSheenLit(0.9)}
        onBlur={() => setSheenLit(0.42)}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        animate={{ scale: pressed ? 0.985 : 1, opacity: disabled ? 0.45 : 1 }}
        transition={pickTransition(reduced, motionTokens.spring.snappy)}
        className="relative block w-(--pad-w) cursor-pointer touch-none rounded-[28px] outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent disabled:cursor-not-allowed"
        style={{ aspectRatio: "132 / 193.6" }}
      >
        <motion.span className="block h-full w-full" animate={bodyControls}
          style={{ transformOrigin: "50% 96%" }}>
          <LockArt
            shackleY={shackleY}
            shackleRotate={shackleRotate}
            shackleScaleX={shackleScaleX}
            dragY={dragY}
            locked={locked}
            glow={glow}
            sheenX={sheenX}
            sheenOpacity={sheenLit}
            pulseKey={pulseKey}
            reduced={reduced}
          />
        </motion.span>
      </motion.button>

      <PadlockCaption
        locked={locked}
        onLabel={onLabel}
        offLabel={offLabel}
        onDescription={onDescription}
        offDescription={offDescription}
        reduced={reduced}
        transition={wordTransition}
      />
      {showDesc ? (
        <span id={descId} className="sr-only">
          {description}
        </span>
      ) : null}
    </div>
  );
}
