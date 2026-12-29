"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { motionTokens } from "../../lib/motion-tokens";
import { cn } from "./cn";
import { Layers, useReducedTransparency } from "./layers";
import type { HoloCardProps } from "./types";

export type { HoloCardProps } from "./types";

export function HoloCard({
  front,
  back,
  flipped,
  defaultFlipped = false,
  onFlippedChange,
  maxTilt = 14,
  intensity = 1,
  gyroscope = true,
  label,
  className,
  style,
}: HoloCardProps) {
  const reducedMotion = useReducedMotion();
  const reducedTransparency = useReducedTransparency();
  const rootRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  const [internalFlipped, setInternalFlipped] = useState(defaultFlipped);
  const isFlipped = flipped ?? internalFlipped;
  const [turns, setTurns] = useState(defaultFlipped ? 1 : 0);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const activeRaw = useMotionValue(0);
  const tiltSpring = { stiffness: 170, damping: 15, mass: 0.9 };
  const spx = useSpring(px, tiltSpring);
  const spy = useSpring(py, tiltSpring);
  const lightSpring = { stiffness: 55, damping: 18, mass: 1 };
  const slx = useSpring(px, lightSpring);
  const sly = useSpring(py, lightSpring);
  const active = useSpring(activeRaw, { stiffness: 120, damping: 22 });

  const rotateY = useTransform(spx, (v) => (reducedMotion ? 0 : v * 2 * maxTilt));
  const rotateX = useTransform(spy, (v) => (reducedMotion ? 0 : -v * 2 * maxTilt));
  const scale = useTransform(active, (a) => (reducedMotion ? 1 : 1 + a * 0.02));
  const lightX = useTransform(slx, (v) => 50 + v * 100);
  const lightY = useTransform(sly, (v) => 50 + v * 100);
  const driftX = useTransform(spx, (v) => -v * 32);
  const driftY = useTransform(spy, (v) => -v * 32);
  const hue = useTransform(spx, (v) => v * 80);
  const foilPos = useMotionTemplate`${useTransform(slx, (v) => 50 + v * 60)}% ${useTransform(sly, (v) => 50 + v * 60)}%`;
  const shadowX = useTransform(spx, (v) => -v * 30);
  const shadowY = useTransform(active, (a) => a * 7);

  const flip = useCallback(
    (direction: 1 | -1) => {
      if (!back) return;
      const next = !isFlipped;
      setTurns((t) => t + direction);
      if (flipped === undefined) setInternalFlipped(next);
      onFlippedChange?.(next);
    },
    [back, flipped, isFlipped, onFlippedChange],
  );

  useEffect(() => {
    if (flipped !== undefined && flipped !== (turns % 2 !== 0)) {
      setTurns((t) => t + 1);
    }
    // Only react to controlled changes, not to local turn bookkeeping.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flipped]);

  const setFromPoint = useCallback(
    (clientX: number, clientY: number) => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      px.set(Math.max(-0.5, Math.min(0.5, (clientX - rect.left) / rect.width - 0.5)));
      py.set(Math.max(-0.5, Math.min(0.5, (clientY - rect.top) / rect.height - 0.5)));
      activeRaw.set(1);
    },
    [activeRaw, px, py],
  );

  const reset = useCallback(() => {
    px.set(0);
    py.set(0);
    activeRaw.set(0);
  }, [activeRaw, px, py]);

  useEffect(() => {
    if (!gyroscope || reducedMotion) return;
    const onOrient = (event: DeviceOrientationEvent) => {
      if (event.gamma === null || event.beta === null) return;
      px.set(Math.max(-0.5, Math.min(0.5, event.gamma / 60)));
      py.set(Math.max(-0.5, Math.min(0.5, (event.beta - 45) / 60)));
      activeRaw.set(0.7);
    };
    window.addEventListener("deviceorientation", onOrient);
    return () => window.removeEventListener("deviceorientation", onOrient);
  }, [activeRaw, gyroscope, px, py, reducedMotion]);

  const requestGyro = useCallback(() => {
    if (!gyroscope) return;
    const ctor = window.DeviceOrientationEvent as
      | (typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> })
      | undefined;
    void ctor?.requestPermission?.().catch(() => undefined);
  }, [gyroscope]);

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    if (event.pointerType === "touch") {
      const drag = dragRef.current;
      if (!drag || drag.id !== event.pointerId) return;
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 6) drag.moved = true;
    }
    setFromPoint(event.clientX, event.clientY);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    requestGyro();
    if (event.pointerType === "touch") {
      dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
      setFromPoint(event.clientX, event.clientY);
    }
  };

  const onClick = (event: PointerEvent<HTMLDivElement>) => {
    if (!back) return;
    if (dragRef.current?.moved) {
      dragRef.current = null;
      return;
    }
    dragRef.current = null;
    const rect = rootRef.current?.getBoundingClientRect();
    const rtl = rootRef.current?.closest("[dir]")?.getAttribute("dir") === "rtl";
    const startSide = rect ? event.clientX - rect.left < rect.width / 2 : false;
    flip(startSide !== rtl ? -1 : 1);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!back) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      const rtl = rootRef.current?.closest("[dir]")?.getAttribute("dir") === "rtl";
      flip(rtl ? -1 : 1);
    }
  };

  const plain = reducedTransparency || Boolean(reducedMotion);
  const layerProps = {
    active,
    lightX,
    lightY,
    driftX,
    driftY,
    hue,
    foilPos,
    intensity: Math.max(0, Math.min(1, intensity)),
    plain,
  };
  const faceClass =
    "absolute inset-0 overflow-hidden rounded-[22px] bg-surface shadow-[inset_0_0_0_1px_oklch(from_var(--neutral-0)_l_c_h/0.14)] [backface-visibility:hidden]";

  return (
    <div
      ref={rootRef}
      role={back ? "button" : undefined}
      aria-roledescription={back ? "flip card" : undefined}
      aria-pressed={back ? isFlipped : undefined}
      aria-label={label}
      tabIndex={back ? 0 : undefined}
      onPointerMove={onPointerMove}
      onPointerDown={onPointerDown}
      onPointerLeave={reset}
      onPointerCancel={reset}
      onClick={onClick}
      onKeyDown={onKeyDown}
      className={cn(
        "relative aspect-[5/7] w-full max-w-[300px] touch-pan-y select-none [perspective:900px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent",
        back ? "cursor-pointer" : undefined,
        className,
      )}
      style={style}
    >
      <motion.div
        aria-hidden="true"
        className="absolute top-[3%] start-[5%] h-[94%] w-[90%] rounded-[22px] shadow-[0_18px_42px_-14px_oklch(0%_0_0/0.24)]"
        style={{ x: shadowX, y: shadowY }}
      />
      <motion.div
        className="absolute inset-0 [transform-style:preserve-3d]"
        style={{ rotateX, rotateY, scale }}
      >
        <motion.div
          className="absolute inset-0 [transform-style:preserve-3d]"
          animate={{ rotateY: reducedMotion ? 0 : turns * 180 }}
          transition={
            reducedMotion
              ? motionTokens.reduced.fade
              : { type: "spring", stiffness: 90, damping: 14, mass: 1 }
          }
        >
          <div
            className={faceClass}
            aria-hidden={isFlipped}
            inert={isFlipped}
            style={reducedMotion ? { opacity: isFlipped ? 0 : 1, transition: "opacity 160ms" } : undefined}
          >
            <div className="absolute inset-0">{front}</div>
            <Layers {...layerProps} glitter />
          </div>
          {back ? (
            <div
              className={`${faceClass} [transform:rotateY(180deg)]`}
              aria-hidden={!isFlipped}
              inert={!isFlipped}
              style={
                reducedMotion
                  ? { opacity: isFlipped ? 1 : 0, transform: "none", transition: "opacity 160ms" }
                  : undefined
              }
            >
              <div className="absolute inset-0">{back}</div>
              <Layers {...layerProps} glitter={false} />
            </div>
          ) : null}
        </motion.div>
      </motion.div>
    </div>
  );
}
