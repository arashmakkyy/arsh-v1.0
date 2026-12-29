import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent, RefObject } from "react";
import { motion } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";
import {
  add, foldGeometry, length, nearestCorner, pullTarget, rubberBand,
  scale as scalePoint, shapeRadius, sub, type Point,
} from "./geometry";
import { useSticker, type SurfaceSize } from "./use-sticker";
import type { StickerPeelItem, StickerPeelLabels, StickerPlacement } from "./types";

interface StickerProps {
  item: StickerPeelItem;
  placement: StickerPlacement;
  surface: SurfaceSize;
  surfaceRef: RefObject<HTMLDivElement | null>;
  helpId: string;
  zIndex: number;
  labels: StickerPeelLabels;
  onRaise: (id: string) => void;
  onSettle: (id: string, placement: StickerPlacement) => void;
  announce: (message: string) => void;
}

const HOVER_LIFT_PX = 24;

export function Sticker(props: StickerProps) {
  const { item, surface, helpId, zIndex, labels, onRaise, announce } = props;
  const shape = item.shape ?? "rounded";
  const s = useSticker(props);
  const { drag } = s;

  const onPointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button > 0 || drag.current.mode === "keyboard") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    onRaise(item.id);
    const local = s.localPoint(e);
    const { w, h } = s.sizeRef.current;
    drag.current.corner = nearestCorner(shape, w, h, local);
    drag.current.grabLocal = local;
    drag.current.pointerId = e.pointerId;
    drag.current.last = s.surfacePoint(e);
    drag.current.lastTime = e.timeStamp;
    drag.current.velocity = 0;
    window.clearTimeout(drag.current.hoverTimer);
    if (s.reduced) {
      s.carry(s.surfacePoint(e), labels.pickedUp(item.label));
    } else {
      drag.current.mode = "peel";
      s.setActive(true);
      s.setFold(drag.current.corner.point);
      s.foldX.jump(drag.current.corner.point.x);
      s.foldY.jump(drag.current.corner.point.y);
    }
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const state = drag.current;
    const pointer = s.surfacePoint(e);
    if (state.mode === "rest" || state.mode === "hover") {
      if (e.pointerType !== "mouse" || s.reduced) return;
      const { w, h } = s.sizeRef.current;
      const corner = nearestCorner(shape, w, h, s.localPoint(e));
      const sameCorner = state.corner && length(sub(state.corner.point, corner.point)) < 1;
      if (state.mode === "hover" && !sameCorner) {
        // Lay the lifted corner flat before lifting the next one.
        s.flatten();
        s.liftTarget.set(0.12);
        window.clearTimeout(state.hoverTimer);
        state.hoverTimer = window.setTimeout(() => {
          state.corner = corner;
          s.setFold(add(corner.point, scalePoint(corner.inward, HOVER_LIFT_PX)));
          s.liftTarget.set(0.32);
        }, 140);
        return;
      }
      state.mode = "hover";
      state.corner = corner;
      s.setFold(add(corner.point, scalePoint(corner.inward, HOVER_LIFT_PX)));
      s.liftTarget.set(0.32);
      return;
    }
    if (e.pointerId !== state.pointerId) return;
    const dt = Math.max(e.timeStamp - state.lastTime, 1);
    const speed = length(sub(pointer, state.last)) / dt;
    state.velocity = state.velocity * 0.6 + speed * 0.4;
    state.last = pointer;
    state.lastTime = e.timeStamp;
    if (state.mode === "peel" && state.corner) {
      const pulled = pullTarget(state.corner, state.grabLocal, s.localPoint(e));
      const target = add(state.corner.point, scalePoint(sub(pulled, state.corner.point), 1.35));
      s.setFold(target);
      const { w, h } = s.sizeRef.current;
      const fold = foldGeometry(w, h, state.corner.point, target);
      s.liftTarget.set(0.32 + 0.5 * Math.min(fold?.depth ?? 0, 1));
      const pullDist = length(sub(target, state.corner.point));
      const tug = state.velocity > 1.15 && pullDist > 34;
      const carriedAway = pullDist > Math.max(w, h) * 0.95;
      if ((fold && fold.depth >= 1) || tug || carriedAway) {
        s.carry(pointer, labels.peeledOff(item.label));
      }
    } else if (state.mode === "carried") {
      const next = rubberBand(sub(pointer, state.grabOffset), surface.w, surface.h, s.halfExtents());
      s.targetX.set(next.x);
      s.targetY.set(next.y);
      if (s.reduced) { s.centerX.jump(next.x); s.centerY.jump(next.y); }
    }
  };

  const endPointer = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const state = drag.current;
    if (e.pointerId !== state.pointerId) return;
    state.pointerId = -1;
    if (state.mode === "peel") {
      state.mode = "rest";
      s.flatten();
      s.liftTarget.set(0);
      s.setActive(false);
    } else if (state.mode === "carried") {
      s.drop();
    }
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    const state = drag.current;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onRaise(item.id);
      if (state.mode === "keyboard") {
        s.drop();
      } else if (state.mode === "rest" || state.mode === "hover") {
        state.mode = "keyboard";
        state.pickup = { x: s.targetX.get(), y: s.targetY.get() };
        s.flatten();
        s.scaleTarget.set(s.reduced ? 1 : 1.03);
        s.liftTarget.set(1);
        s.setPressed(true);
        s.setActive(true);
        announce(labels.pickedUp(item.label));
      }
      return;
    }
    if (state.mode !== "keyboard") return;
    const step = e.shiftKey ? 40 : 10;
    const moves: Record<string, Point> = {
      ArrowUp: { x: 0, y: -step }, ArrowDown: { x: 0, y: step },
      ArrowLeft: { x: -step, y: 0 }, ArrowRight: { x: step, y: 0 },
    };
    if (e.key === "Escape") {
      e.preventDefault();
      s.targetX.set(state.pickup.x);
      s.targetY.set(state.pickup.y);
      s.scaleTarget.set(1);
      s.liftTarget.set(0);
      s.setPressed(false);
      s.setActive(false);
      state.mode = "rest";
      announce(labels.putBack(item.label));
    } else if (moves[e.key]) {
      e.preventDefault();
      const next = rubberBand(
        add({ x: s.targetX.get(), y: s.targetY.get() }, moves[e.key] as Point),
        surface.w, surface.h, s.halfExtents(),
      );
      s.targetX.set(next.x);
      s.targetY.set(next.y);
    }
  };

  const radius = shapeRadius(shape, s.size.w || 72, s.size.h || 72);
  const dieCut = "light-dark(oklch(from var(--foreground) 100% 0 0), oklch(from var(--foreground) 94% 0 0))";
  const paper = "light-dark(color-mix(in oklab, var(--surface) 94%, var(--tone-amber)), color-mix(in oklab, var(--surface-raised) 82%, oklch(from var(--foreground) 94% 0 0)))";
  return (
    <motion.button
      ref={s.buttonRef}
      type="button"
      aria-label={item.label}
      aria-roledescription="sticker"
      aria-pressed={s.pressed}
      aria-describedby={helpId}
      data-active={s.active || undefined}
      className="absolute top-0 cursor-grab touch-none select-none border-0 bg-transparent p-0 outline-none [-webkit-tap-highlight-color:transparent] focus-visible:[outline:2px_solid_var(--focus-outline)] focus-visible:[outline-offset:2px] data-[active=true]:cursor-grabbing data-[active=true]:[outline:2px_solid_var(--focus-outline)] data-[active=true]:[outline-offset:2px]"
      // Physical anchor: center coordinates are surface px; placements mirror logically in RTL.
      style={{ left: 0, transform: s.transform, transformOrigin: "0 0", zIndex, transition: `outline-color ${motionTokens.duration.fast}s` }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endPointer}
      onPointerCancel={endPointer}
      onPointerLeave={() => {
        if (drag.current.mode === "hover") {
          drag.current.mode = "rest";
          window.clearTimeout(drag.current.hoverTimer);
          s.flatten();
          s.liftTarget.set(0);
        }
      }}
      onKeyDown={onKeyDown}
      onClick={(e) => e.preventDefault()}
      onBlur={() => { if (drag.current.mode === "keyboard") s.drop(); }}
    >
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          borderRadius: radius, opacity: s.liftSpring,
          boxShadow: "0 10px 24px -8px color-mix(in oklab, var(--foreground) 18%, transparent), 0 2px 6px color-mix(in oklab, var(--foreground) 6%, transparent)",
        }}
      />
      <span
        ref={s.frontRef}
        aria-hidden="true"
        className="relative block p-[3px]"
        style={{
          borderRadius: radius, backgroundColor: dieCut,
          boxShadow: "0 1px 2px color-mix(in oklab, var(--foreground) 7%, transparent)",
        }}
      >
        <span className="block overflow-hidden" style={{ borderRadius: Math.max(radius - 3, 0) }}>
          {item.content}
        </span>
      </span>
      <span
        ref={s.flapRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ visibility: "hidden", filter: "drop-shadow(0 6px 6px color-mix(in oklab, var(--foreground) 16%, transparent))" }}
      >
        <span ref={s.backRef} className="absolute inset-0 block overflow-hidden" style={{ borderRadius: radius, backgroundColor: paper, transformOrigin: "0 0" }}>
          <span ref={s.shadeRef} className="absolute inset-0 block" />
        </span>
      </span>
    </motion.button>
  );
}
