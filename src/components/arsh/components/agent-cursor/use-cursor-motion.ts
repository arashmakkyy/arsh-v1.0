"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { animate, useMotionValue } from "motion/react";
import type { AnimationPlaybackControls, MotionValue } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";

export interface CursorTarget {
  /** Physical transform x, already signed for the reading direction. */
  x: number;
  y: number;
}

export type CursorTravelMode = "travel" | "track" | "jump";

export interface CursorMotionOptions {
  reduced: boolean;
  speed: number;
  mode: CursorTravelMode;
  visible: boolean;
}

/**
 * Drives one cursor with motion values so travel never re-renders React.
 * Travel follows a gentle quadratic arc with an ease-in-out curve, 280 to 600ms by distance.
 */
export function useCursorMotion(
  target: CursorTarget | null,
  { reduced, speed, mode, visible }: CursorMotionOptions,
): { x: MotionValue<number>; y: MotionValue<number> } {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const placed = useRef(false);
  const last = useRef<{ x: number; y: number; mode: CursorTravelMode } | null>(null);
  const controls = useRef<AnimationPlaybackControls[]>([]);

  useLayoutEffect(() => {
    if (!target || !visible) return;
    const previous = last.current;
    if (previous && previous.x === target.x && previous.y === target.y && previous.mode === mode) return;
    last.current = { x: target.x, y: target.y, mode };
    controls.current.forEach((control) => control.stop());
    controls.current = [];

    if (!placed.current || reduced || mode === "jump") {
      x.jump(target.x);
      y.jump(target.y);
      placed.current = true;
      return;
    }

    const fromX = x.get();
    const fromY = y.get();
    const dx = target.x - fromX;
    const dy = target.y - fromY;
    const distance = Math.hypot(dx, dy);
    if (distance < 0.5) {
      x.jump(target.x);
      y.jump(target.y);
      return;
    }

    if (mode === "track") {
      const transition = pickTransition(
        reduced,
        { duration: 0.09 / speed, ease: [...motionTokens.ease.standard] },
        motionTokens.reduced.instant,
      );
      controls.current = [animate(x, target.x, transition), animate(y, target.y, transition)];
      return;
    }

    const duration = Math.min(0.6, Math.max(0.28, 0.28 + distance * 0.00045)) / speed;
    const lift = Math.min(26, Math.max(5, distance * 0.1));
    const ease: [number, number, number, number] = [...motionTokens.ease.inOut];
    controls.current = [
      animate(x, target.x, { duration, ease }),
      animate(y, [fromY, (fromY + target.y) / 2 - lift, target.y], {
        duration,
        times: [0, 0.5, 1],
        ease: [ease, ease],
      }),
    ];
  }, [target, reduced, speed, mode, visible, x, y]);

  useEffect(
    () => () => {
      controls.current.forEach((control) => control.stop());
      controls.current = [];
    },
    [],
  );

  return { x, y };
}
