"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { animate, useMotionValue, useSpring, useTransform } from "motion/react";
import { motionTokens } from "./motion";
import { LIFT, LIFT_DISTANCE, PEEK, ROTATE, SHRINK, VISIBLE, clampUnit, fadeOut, reducedFade, throwSpring } from "./card-stack-helpers";

export function useCardStack1(params: Record<string, any>) {
  const { decision, depth, fling, id, interactive, lift, onGone, onThrown, reduced, returnFrom } = params;
const cardRef = useRef<HTMLDivElement>(null);
  // A card brought back by undo starts where it left the screen; with reduced motion it simply fades in at home.
  const travel = returnFrom && !reduced ? returnFrom : undefined;
  const x = useMotionValue(travel?.x ?? 0);
  const y = useMotionValue(travel?.y ?? 0);
  const tilt = useMotionValue(travel?.tilt ?? 1);
  const opacity = useMotionValue(returnFrom ? 0 : 1);
  const rotate = useTransform([x, tilt], ([offset = 0, sign = 0]: number[]) => offset * ROTATE * sign);
  // Depth springs toward its slot; while the top card is dragged away, the cards behind already start to rise.
  const depthTarget = useTransform(lift, (value: any) => depth - (depth > 0 ? value * LIFT : 0));
  const depthSpring = useSpring(depthTarget, motionTokens.spring.smooth);
  const shown = reduced ? depthTarget : depthSpring;
  const scale = useTransform(shown, (value: any) => 1 - value * SHRINK);
  const lower = useTransform(shown, (value: any) => value * PEEK);
  const presence = useTransform(shown, [VISIBLE - 2, VISIBLE - 1], [1, 0]);
  const shade = useTransform(shown, [0, 2], [0, 1]);
  const keep = useTransform(x, [16, 96], [0, 1]);
  const pass = useTransform(x, [-96, -16], [1, 0]);
  const drag = useRef<{ ox: number; oy: number; samples: { t: number; x: number; y: number }[] } | null>(null);
  const settled = useRef(!returnFrom);
  const wasDecided = useRef(false);
  // A card flying home from undo or start over leaves the stack alone: the cards behind make room in one motion instead of
  // pausing half-risen until it lands. Grabbing it mid-flight hands the stack back to the drag.
  const homing = useRef(false);

  // The top card reports how far it has travelled, so the stack behind responds to the drag and the throw.
  useEffect(() => {
    if (!interactive) return;
    const update = () => { if (!homing.current) lift.set(clampUnit(Math.hypot(x.get(), y.get() * .5) / LIFT_DISTANCE)); };
    const offX = x.on("change", update), offY = y.on("change", update);
    return () => { offX(); offY(); };
  }, [interactive, lift, x, y]);

  useLayoutEffect(() => {
    if (decision) {
      // A key or button can decide the card mid-drag; the throw takes over from the finger.
      drag.current = null;
      homing.current = false;
      cardRef.current?.removeAttribute("data-dragging");
      wasDecided.current = true;
      const direction = decision === "right" ? 1 : -1;
      const width = cardRef.current?.offsetWidth ?? 320;
      const cx = x.get(), cy = y.get();
      // Buttons and keys throw with a default flick; a drag keeps the finger's velocity.
      const velocity = fling(id) ?? { x: direction * 900, y: -120 };
      const speed = Math.hypot(velocity.x, velocity.y);
      // Leave along the flick when it heads the chosen way, otherwise along the drag, otherwise straight out.
      let ux = velocity.x, uy = velocity.y;
      if (speed < 200 || Math.sign(ux) !== direction) { ux = Math.abs(cx) > 8 ? cx : direction; uy = Math.abs(cx) > 8 ? cy * .5 : -.12; }
      const length = Math.hypot(ux, uy) || 1;
      ux /= length; uy /= length;
      if (Math.abs(ux) < .45) { ux = direction * .45; uy = Math.sign(uy || -1) * Math.sqrt(1 - .45 * .45); }
      // Far enough to clear a typical preview or card column; the fade finishes before the spring does.
      const reach = width * 1.6;
      const exit = { x: cx + ux * reach, y: cy + uy * reach, tilt: tilt.get() };
      onThrown(id, exit);
      if (reduced) { animate(opacity, 0, { ...reducedFade, onComplete: () => onGone(id) }); return; }
      animate(x, exit.x, { ...throwSpring, velocity: velocity.x });
      animate(y, exit.y, { ...throwSpring, velocity: velocity.y });
      animate(opacity, 0, { ...fadeOut, onComplete: () => onGone(id) });
      return;
    }
    // Undo, or a first mount from where the card left: come back from there, catching any flight in progress.
    if (!wasDecided.current && settled.current) return;
    wasDecided.current = false;
    settled.current = true;
    const delay = returnFrom?.delay ?? 0;
    if (reduced) { x.jump(0); y.jump(0); animate(opacity, 1, { ...reducedFade, delay }); return; }
    homing.current = true;
    animate(x, 0, { ...motionTokens.spring.smooth, delay, onComplete: () => { homing.current = false; } });
    animate(y, 0, { ...motionTokens.spring.smooth, delay });
    animate(opacity, 1, { duration: motionTokens.duration.fast, delay, ease: [...motionTokens.ease.enter] });
    // Only the decision drives this effect; the return position is read once at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [decision]);
  return { cardRef, drag, homing, keep, lower, opacity, pass, presence, rotate, scale, shade, tilt, x, y };
}

