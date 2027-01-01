import { useRef } from "react";

interface GridGestureOptions {
  columns: number;
  rtl: boolean;
  photoCount: number;
  focusCell: (index: number) => void;
  stepZoom: (direction: 1 | -1) => void;
  setPinch: (scale: number) => void;
}

/** Keyboard roving focus plus two-pointer pinch zoom for the grid. */
export function useGridGestures({ columns, rtl, photoCount, focusCell, stepZoom, setPinch }: GridGestureOptions) {
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinchStart = useRef<number | null>(null);

  const onGridKeyDown = (event: React.KeyboardEvent) => {
    const target = (event.target as HTMLElement).closest<HTMLButtonElement>("button[data-index]");
    if (!target) return;
    const index = Number(target.dataset.index);
    const horizontal = rtl ? -1 : 1;
    const moves: Record<string, number> = {
      ArrowRight: horizontal, ArrowLeft: -horizontal, ArrowDown: columns, ArrowUp: -columns,
      PageDown: columns * 3, PageUp: -columns * 3,
    };
    if (event.key in moves) { event.preventDefault(); focusCell(index + (moves[event.key] ?? 0)); }
    else if (event.key === "Home") { event.preventDefault(); focusCell(0); }
    else if (event.key === "End") { event.preventDefault(); focusCell(photoCount - 1); }
    else if (event.key === "+" || event.key === "=") { event.preventDefault(); stepZoom(1); }
    else if (event.key === "-") { event.preventDefault(); stepZoom(-1); }
  };

  const endPointer = (event: React.PointerEvent) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) { pinchStart.current = null; setPinch(1); }
  };

  const pointerHandlers = {
    onPointerDown: (event: React.PointerEvent) => {
      pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    },
    onPointerMove: (event: React.PointerEvent) => {
      if (!pointers.current.has(event.pointerId)) return;
      pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.current.size !== 2) return;
      const [a, b] = [...pointers.current.values()] as [{ x: number; y: number }, { x: number; y: number }];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchStart.current === null) { pinchStart.current = distance; return; }
      const ratio = distance / pinchStart.current;
      setPinch(Math.min(1.35, Math.max(0.74, ratio)));
      if (ratio > 1.28) { stepZoom(1); pinchStart.current = distance; setPinch(1); }
      else if (ratio < 0.78) { stepZoom(-1); pinchStart.current = distance; setPinch(1); }
    },
    onPointerUp: endPointer,
    onPointerCancel: endPointer,
  };

  return { onGridKeyDown, pointerHandlers };
}
