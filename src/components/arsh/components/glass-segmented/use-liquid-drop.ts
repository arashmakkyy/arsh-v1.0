import { animate, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, RefObject } from "react";

export interface SegmentBox {
  x: number;
  width: number;
}

const LEAD = { type: "spring", stiffness: 720, damping: 42, mass: 0.9 } as const;
const TRAIL = { type: "spring", stiffness: 340, damping: 36, mass: 1 } as const;
const DRAG_LEAD = { type: "spring", stiffness: 900, damping: 52, mass: 0.9 } as const;
const DRAG_TRAIL = { type: "spring", stiffness: 420, damping: 40, mass: 1 } as const;

/**
 * Liquid indicator physics: each edge of the drop has its own spring.
 * The edge facing the travel is quick, the other lags, so the drop
 * stretches and thins between segments. Dragging the selected segment
 * pulls the same springs; release projects velocity to pick a landing.
 */
export function useLiquidDrop(
  rootRef: RefObject<HTMLDivElement | null>,
  segmentRefs: RefObject<(HTMLButtonElement | null)[]>,
  selectedIndex: number,
  enabled: boolean[],
  restHeight: number,
  onPick: (index: number) => void,
) {
  const reduced = useReducedMotion();
  const [boxes, setBoxes] = useState<SegmentBox[]>([]);
  const [dragging, setDragging] = useState(false);
  const left = useMotionValue(0);
  const right = useMotionValue(0);
  const settled = useRef(false);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startLeft: number;
    startRight: number;
    samples: { x: number; t: number }[];
    moved: boolean;
  } | null>(null);
  const suppressClick = useRef(false);

  const measure = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    const rootBox = root.getBoundingClientRect();
    const next = segmentRefs.current.map((el) => {
      if (!el) return { x: 0, width: 0 };
      const r = el.getBoundingClientRect();
      return { x: r.left - rootBox.left - 1, width: r.width };
    });
    setBoxes((prev) =>
      prev.length === next.length &&
      prev.every((b, i) => Math.abs(b.x - next[i]!.x) < 0.5 && Math.abs(b.width - next[i]!.width) < 0.5)
        ? prev
        : next,
    );
  }, [rootRef, segmentRefs]);

  useEffect(() => {
    measure();
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, [measure, rootRef]);

  const springTo = useCallback(
    (box: SegmentBox, fromDrag = false) => {
      const targetLeft = box.x;
      const targetRight = box.x + box.width;
      if (reduced || !settled.current) {
        left.set(targetLeft);
        right.set(targetRight);
        settled.current = true;
        return;
      }
      const movingRight = targetLeft + box.width / 2 >= (left.get() + right.get()) / 2;
      animate(left, targetLeft, movingRight ? (fromDrag ? DRAG_TRAIL : TRAIL) : fromDrag ? DRAG_LEAD : LEAD);
      animate(right, targetRight, movingRight ? (fromDrag ? DRAG_LEAD : LEAD) : fromDrag ? DRAG_TRAIL : TRAIL);
    },
    [left, right, reduced],
  );

  // Follow selection (click, keys, controlled change) unless mid-drag.
  useEffect(() => {
    const box = boxes[selectedIndex];
    if (box && box.width > 0 && !dragRef.current) springTo(box);
  }, [boxes, selectedIndex, springTo]);

  const width = useTransform([left, right], ([l = 0, r = 0]: number[]) => Math.max(0, r - l));
  const restWidth = boxes[selectedIndex]?.width ?? 0;
  const height = useTransform(width, (w) => {
    if (!restWidth || w <= restWidth) return restHeight;
    const thin = restHeight * Math.pow(restWidth / w, 0.14);
    return Math.max(restHeight - 3, thin);
  });
  const y = useTransform(height, (h) => (restHeight - h) / 2 + (restHeight === 34 ? 4 : 3));

  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>, index: number) => {
    if (index !== selectedIndex || event.button !== 0) return;
    const box = boxes[index];
    if (!box) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startLeft: box.x,
      startRight: box.x + box.width,
      samples: [{ x: event.clientX, t: performance.now() }],
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointerId || boxes.length === 0) return;
    const dx = event.clientX - drag.startX;
    if (Math.abs(dx) > 4) drag.moved = true;
    if (!drag.moved) return;
    const first = boxes.find((_, i) => enabled[i]) ?? boxes[0]!;
    const last = [...boxes].reverse().find((_, i) => enabled[boxes.length - 1 - i]) ?? boxes[boxes.length - 1]!;
    const w = drag.startRight - drag.startLeft;
    const minLeft = first.x + first.width / 2 - w / 2;
    const maxLeft = last.x + last.width / 2 - w / 2;
    const targetLeft = Math.min(maxLeft, Math.max(minLeft, drag.startLeft + dx));
    drag.samples.push({ x: event.clientX, t: performance.now() });
    if (drag.samples.length > 6) drag.samples.shift();
    if (reduced) {
      left.set(targetLeft);
      right.set(targetLeft + w);
      return;
    }
    const movingRight = dx >= 0;
    animate(left, targetLeft, movingRight ? DRAG_TRAIL : DRAG_LEAD);
    animate(right, targetLeft + w, movingRight ? DRAG_LEAD : DRAG_TRAIL);
  };

  const endDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    if (!drag.moved) return;
    suppressClick.current = true;
    const now = performance.now();
    const recent = drag.samples.filter((s) => now - s.t < 120);
    const first = recent[0];
    const lastSample = recent[recent.length - 1];
    const velocity =
      first && lastSample && lastSample.t > first.t
        ? ((lastSample.x - first.x) / (lastSample.t - first.t)) * 1000
        : 0;
    const center = (left.get() + right.get()) / 2 + velocity * 0.16;
    let best = selectedIndex;
    let bestDist = Infinity;
    boxes.forEach((box, i) => {
      if (!enabled[i]) return;
      const dist = Math.abs(box.x + box.width / 2 - center);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    if (best !== selectedIndex) onPick(best);
    const box = boxes[best];
    if (box) springTo(box, true);
  };

  return {
    boxes,
    dragging,
    left,
    width,
    height,
    y,
    suppressClick,
    handlers: { onPointerDown, onPointerMove, onPointerUp: endDrag, onPointerCancel: endDrag },
  };
}
