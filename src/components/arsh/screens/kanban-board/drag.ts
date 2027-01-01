import type { DragState } from "./board";
import type { GhostState } from "./overlays";
import type { KanbanCard, KanbanGroupBy } from "./types";

export interface DragDeps {
  cards: KanbanCard[];
  groupBy: KanbanGroupBy;
  cardRefs: React.RefObject<Map<string, HTMLElement>>;
  dragRef: React.RefObject<{ id: string; startX: number; startY: number; dx: number; dy: number; active: boolean; lastX: number } | null>;
  suppressClick: React.RefObject<number>;
  setDrag: React.Dispatch<React.SetStateAction<DragState | null>>;
  setGhost: React.Dispatch<React.SetStateAction<GhostState | null>>;
  moveCard: (id: string, column: string, lane: string | null, index: number) => void;
}

/** Pointer drag: lift after a small threshold, tilt with velocity, drop into the hovered cell slot. */
export function makeCardPointerDown(deps: DragDeps) {
  const { cards, groupBy, cardRefs, dragRef, suppressClick, setDrag, setGhost, moveCard } = deps;
  return (e: React.PointerEvent, id: string) => {
    if (e.button !== 0) return;
    const el = cardRefs.current.get(id);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    dragRef.current = { id, startX: e.clientX, startY: e.clientY, dx: e.clientX - rect.left, dy: e.clientY - rect.top, active: false, lastX: e.clientX };
    const card = cards.find((c) => c.id === id);
    const onMove = (ev: PointerEvent) => {
      const d = dragRef.current;
      if (!d || !card) return;
      if (!d.active && Math.hypot(ev.clientX - d.startX, ev.clientY - d.startY) < 5) return;
      d.active = true;
      const tilt = Math.max(-4, Math.min(4, (ev.clientX - d.lastX) * 0.35));
      d.lastX = ev.clientX;
      setGhost({ x: ev.clientX - d.dx, y: ev.clientY - d.dy, w: rect.width, tilt });
      const under = document.elementFromPoint(ev.clientX, ev.clientY)?.closest<HTMLElement>("[data-cell]");
      if (under) {
        const [column, lane] = (under.dataset.cell ?? "").split("|");
        const cellEls = [...under.querySelectorAll<HTMLElement>("[data-card-id]")].filter((n) => n.dataset.cardId !== id);
        let index = cellEls.length;
        for (let i = 0; i < cellEls.length; i++) {
          const r = cellEls[i]!.getBoundingClientRect();
          if (ev.clientY < r.top + r.height / 2) { index = i; break; }
        }
        setDrag({ id, column: column!, lane: lane ? lane : null, index });
      } else {
        setDrag((prev) => prev ?? { id, column: card.column, lane: groupBy === "assignee" ? card.assignee : null, index: 0 });
      }
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      const d = dragRef.current;
      dragRef.current = null;
      if (d?.active) {
        suppressClick.current = Date.now();
        setDrag((current) => {
          if (current) moveCard(current.id, current.column, current.lane, current.index);
          return null;
        });
        setGhost(null);
      }
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };
}
