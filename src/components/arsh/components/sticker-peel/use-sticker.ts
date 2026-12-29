import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { useMotionTemplate, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring } from "motion/react";
import {
  add, clampCenter, foldGeometry, rotatePoint, rotatedHalfExtents, sub, type Corner, type Point,
} from "./geometry";
import type { StickerPeelItem, StickerPeelLabels, StickerPlacement } from "./types";

export interface SurfaceSize { w: number; h: number; rtl: boolean }
export type StickerMode = "rest" | "hover" | "peel" | "carried" | "keyboard";

export interface StickerDrag {
  mode: StickerMode; pointerId: number; corner: Corner | null; grabLocal: Point;
  grabOffset: Point; pickup: Point; last: Point; lastTime: number; velocity: number;
  hoverTimer: number;
}

interface UseStickerArgs {
  item: StickerPeelItem;
  placement: StickerPlacement;
  surface: SurfaceSize;
  surfaceRef: RefObject<HTMLDivElement | null>;
  labels: StickerPeelLabels;
  onSettle: (id: string, placement: StickerPlacement) => void;
  announce: (message: string) => void;
}

const CENTER_SPRING = { type: "spring", stiffness: 340, damping: 37, mass: 1 } as const;
const FOLD_SPRING = { type: "spring", stiffness: 430, damping: 41, mass: 1 } as const;
const LIFT_SPRING = { type: "spring", stiffness: 300, damping: 35, mass: 1 } as const;

/**
 * Motion state for one sticker: center/scale/lift springs, fold painting
 * straight to clip-path and transform (no React render per frame), and the
 * settle/drop/carry transitions shared by pointer and keyboard paths.
 */
export function useSticker({ item, placement, surface, surfaceRef, labels, onSettle, announce }: UseStickerArgs) {
  const sign = surface.rtl ? -1 : 1;
  const reduced = useReducedMotion();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const frontRef = useRef<HTMLSpanElement>(null);
  const flapRef = useRef<HTMLSpanElement>(null);
  const backRef = useRef<HTMLSpanElement>(null);
  const shadeRef = useRef<HTMLSpanElement>(null);
  const sizeRef = useRef({ w: 0, h: 0 });
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [pressed, setPressed] = useState(false);
  const [active, setActive] = useState(false);

  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  const centerX = useSpring(targetX, CENTER_SPRING);
  const centerY = useSpring(targetY, CENTER_SPRING);
  const scaleTarget = useMotionValue(1);
  const scaleSpring = useSpring(scaleTarget, LIFT_SPRING);
  const liftTarget = useMotionValue(0);
  const liftSpring = useSpring(liftTarget, LIFT_SPRING);
  const foldTargetX = useMotionValue(0);
  const foldTargetY = useMotionValue(0);
  const foldX = useSpring(foldTargetX, FOLD_SPRING);
  const foldY = useSpring(foldTargetY, FOLD_SPRING);
  const rotateValue = useMotionValue(placement.rotate * sign);
  const transform = useMotionTemplate`translate(${centerX}px, ${centerY}px) rotate(${rotateValue}deg) scale(${scaleSpring}) translate(-50%, -50%)`;

  const drag = useRef<StickerDrag>({
    mode: "rest", pointerId: -1, corner: null, grabLocal: { x: 0, y: 0 },
    grabOffset: { x: 0, y: 0 }, pickup: { x: 0, y: 0 }, last: { x: 0, y: 0 },
    lastTime: 0, velocity: 0, hoverTimer: 0,
  });
  const placedRef = useRef(false);
  const settledRef = useRef("");
  const surfaceRefSize = useRef({ w: 0, h: 0 });

  const placementPoint = useCallback((): Point => ({
    x: (surface.rtl ? 1 - placement.x : placement.x) * surface.w,
    y: placement.y * surface.h,
  }), [placement.x, placement.y, surface]);

  useEffect(() => {
    const el = buttonRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      const next = { w: el.offsetWidth, h: el.offsetHeight };
      sizeRef.current = next;
      setSize(next);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Glide to external placement changes (such as a reset); jump on first layout.
  useEffect(() => {
    if (surface.w <= 0 || surface.h <= 0) return;
    rotateValue.set(placement.rotate * sign);
    const mode = drag.current.mode;
    if (mode === "carried" || mode === "keyboard" || mode === "peel") return;
    const point = placementPoint();
    const key = `${placement.x}:${placement.y}:${placement.rotate}`;
    const resized = surfaceRefSize.current.w !== surface.w || surfaceRefSize.current.h !== surface.h;
    surfaceRefSize.current = { w: surface.w, h: surface.h };
    if (!placedRef.current) {
      placedRef.current = true;
      targetX.jump(point.x); targetY.jump(point.y);
      centerX.jump(point.x); centerY.jump(point.y);
    } else if (settledRef.current !== key || resized) {
      targetX.set(point.x); targetY.set(point.y);
    }
    settledRef.current = key;
  }, [placement, placementPoint, sign, surface.w, surface.h, targetX, targetY, centerX, centerY, rotateValue]);

  const paint = useCallback(() => {
    const front = frontRef.current;
    const flap = flapRef.current;
    const back = backRef.current;
    const shade = shadeRef.current;
    const corner = drag.current.corner;
    if (!front || !flap || !back || !shade) return;
    const { w, h } = sizeRef.current;
    const fold = corner ? foldGeometry(w, h, corner.point, { x: foldX.get(), y: foldY.get() }) : null;
    if (!fold) {
      front.style.clipPath = "";
      flap.style.visibility = "hidden";
      return;
    }
    front.style.clipPath = fold.frontClip;
    flap.style.visibility = "visible";
    back.style.clipPath = fold.flapClip;
    back.style.transform = fold.flapTransform;
    shade.style.background = `linear-gradient(${fold.shadeAngle.toFixed(1)}deg, transparent 52%, color-mix(in oklab, var(--foreground) 9%, transparent) 88%, color-mix(in oklab, var(--foreground) 17%, transparent) 100%)`;
  }, [foldX, foldY]);
  useMotionValueEvent(foldX, "change", paint);
  useMotionValueEvent(foldY, "change", paint);
  useEffect(paint, [paint, size]);

  const surfacePoint = (e: ReactPointerEvent): Point => {
    const rect = surfaceRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  const localPoint = (e: ReactPointerEvent): Point => {
    const { w, h } = sizeRef.current;
    const delta = sub(surfacePoint(e), { x: centerX.get(), y: centerY.get() });
    return add(rotatePoint(delta, -placement.rotate * sign), { x: w / 2, y: h / 2 });
  };
  const halfExtents = () => rotatedHalfExtents(sizeRef.current.w, sizeRef.current.h, placement.rotate);
  const setFold = (point: Point) => { foldTargetX.set(point.x); foldTargetY.set(point.y); };
  const flatten = () => { if (drag.current.corner) setFold(drag.current.corner.point); };

  const settle = (center: Point) => {
    const next: StickerPlacement = {
      x: surface.w ? (surface.rtl ? 1 - center.x / surface.w : center.x / surface.w) : placement.x,
      y: surface.h ? center.y / surface.h : placement.y,
      rotate: placement.rotate,
    };
    settledRef.current = `${next.x}:${next.y}:${next.rotate}`;
    onSettle(item.id, next);
  };
  const drop = () => {
    const clamped = clampCenter({ x: targetX.get(), y: targetY.get() }, surface.w, surface.h, halfExtents());
    targetX.set(clamped.x); targetY.set(clamped.y);
    scaleTarget.set(1); liftTarget.set(0);
    setPressed(false); setActive(false);
    drag.current.mode = "rest";
    announce(labels.stuckDown(item.label));
    settle(clamped);
  };
  const carry = (pointer: Point, message: string) => {
    drag.current.mode = "carried";
    drag.current.grabOffset = sub(pointer, { x: targetX.get(), y: targetY.get() });
    flatten();
    scaleTarget.set(reduced ? 1 : 1.03);
    liftTarget.set(1);
    setPressed(true); setActive(true);
    announce(message);
  };

  return {
    sign, reduced, buttonRef, frontRef, flapRef, backRef, shadeRef, sizeRef, size,
    pressed, setPressed, active, setActive, targetX, targetY, centerX, centerY,
    scaleTarget, liftTarget, liftSpring, foldX, foldY, transform, drag,
    surfacePoint, localPoint, halfExtents, setFold, flatten, drop, carry,
  };
}
