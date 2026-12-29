import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { ServerRackUnit } from "./types";

export function useDrawer(
  units: ServerRackUnit[],
  openId: string | null,
  setOpen: (id: string | null) => void,
  travel: number,
) {
  const [drag, setDrag] = useState<{ id: string; offset: number } | null>(null);
  const hitRefs = useRef(new Map<string, HTMLButtonElement>());
  const dragRef = useRef<{ id: string; startY: number; startOffset: number; lastY: number; lastT: number; velocity: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const rack = { openId, setOpen };
  const geom = { travel };

  const onPointerDown = (id: string) => (e: ReactPointerEvent) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const startOffset = rack.openId === id ? geom.travel : 0;
    dragRef.current = { id, startY: e.clientY, startOffset, lastY: e.clientY, lastT: performance.now(), velocity: 0, moved: false };
    const move = (ev: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const dy = ev.clientY - d.startY;
      if (Math.abs(dy) > 4) d.moved = true;
      const now = performance.now();
      if (now > d.lastT) d.velocity = (ev.clientY - d.lastY) / (now - d.lastT);
      d.lastY = ev.clientY;
      d.lastT = now;
      let offset = d.startOffset + dy;
      if (offset < 0) offset *= 0.35;
      if (offset > geom.travel) offset = geom.travel + (offset - geom.travel) * 0.35;
      setDrag({ id, offset });
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      const d = dragRef.current;
      dragRef.current = null;
      setDrag(null);
      if (!d?.moved) return;
      suppressClick.current = true;
      const offset = d.startOffset + (d.lastY - d.startY);
      const shouldOpen = d.velocity > 0.45 || (d.velocity >= -0.45 && offset > geom.travel / 2);
      rack.setOpen(shouldOpen ? id : rack.openId === id ? null : rack.openId);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const onKeyDown = (index: number) => (e: React.KeyboardEvent) => {
    // Skip units covered by the open drawer (their hit buttons are disabled).
    const focusAt = (i: number, dir: 1 | -1) => {
      for (let idx = i; idx >= 0 && idx < units.length; idx += dir) {
        const el = hitRefs.current.get(units[idx]?.id ?? "");
        if (el && !el.disabled) { el.focus(); return; }
      }
    };
    if (e.key === "ArrowDown") { e.preventDefault(); focusAt(index + 1, 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); focusAt(index - 1, -1); }
    else if (e.key === "Home") { e.preventDefault(); focusAt(0, 1); }
    else if (e.key === "End") { e.preventDefault(); focusAt(units.length - 1, -1); }
    else if (e.key === "Escape" && rack.openId) {
      e.preventDefault();
      const id = rack.openId;
      rack.setOpen(null);
      hitRefs.current.get(id)?.focus();
    }
  };

  return { drag, hitRefs, suppressClick, onPointerDown, onKeyDown };
}
