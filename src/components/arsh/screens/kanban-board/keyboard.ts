import type { KanbanCard, KanbanColumn, KanbanGroupBy, KanbanPerson } from "./types";

export interface KeyboardDeps {
  visibleCards: KanbanCard[];
  columns: KanbanColumn[];
  people: KanbanPerson[];
  groupBy: KanbanGroupBy;
  focusedId: string | null;
  liftedId: string | null;
  selectedId: string | null;
  shortcutsOpen: boolean;
  navOpen: boolean;
  focusCard: (id: string) => void;
  moveCard: (id: string, column: string, lane: string | null, index: number) => void;
  openCard: (id: string) => void;
  setLiftedId: (id: string | null) => void;
  setSelectedId: (id: string | null) => void;
  setShortcutsOpen: (open: boolean) => void;
  setNavOpen: (open: boolean) => void;
  stepDetails: (dir: number) => void;
  newIssueDefault: () => void;
  searchRef: React.RefObject<HTMLInputElement | null>;
}

/** Board keyboard model: arrows rove, Space lifts, Shift+arrows change lane, J/K step details. */
export function makeKeyDownHandler(deps: KeyboardDeps) {
  const { visibleCards, columns, people, groupBy, focusedId, liftedId, selectedId,
    shortcutsOpen, navOpen, focusCard, moveCard, openCard, setLiftedId, setSelectedId,
    setShortcutsOpen, setNavOpen, stepDetails, newIssueDefault, searchRef } = deps;
  return (e: React.KeyboardEvent) => {
    const target = e.target as HTMLElement;
    const typing = target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable;
    if (e.key === "Escape") {
      if (shortcutsOpen) setShortcutsOpen(false);
      else if (liftedId) setLiftedId(null);
      else if (selectedId) setSelectedId(null);
      else if (navOpen) setNavOpen(false);
      return;
    }
    if (typing) return;
    const lanes = groupBy === "assignee"
      ? people.filter((person) => visibleCards.some((c) => c.assignee === person.id)).map((person) => person.id)
      : [null];
    const grid = (column: string, lane: string | null) =>
      visibleCards.filter((c) => c.column === column && (lane === null || c.assignee === lane));
    const current = visibleCards.find((c) => c.id === (liftedId ?? focusedId));
    const moveFocus = (dc: number, dr: number, dl: number) => {
      if (!current) { if (visibleCards[0]) focusCard(visibleCards[0].id); return; }
      const lane = groupBy === "assignee" ? current.assignee : null;
      const laneIdx = Math.max(0, lanes.indexOf(lane as never));
      const colIdx = columns.findIndex((c) => c.id === current.column);
      const rowIdx = grid(current.column, lane).findIndex((c) => c.id === current.id);
      const nextLane = lanes[Math.min(lanes.length - 1, Math.max(0, laneIdx + dl))] ?? lane;
      const nextCol = columns[Math.min(columns.length - 1, Math.max(0, colIdx + dc))]!;
      const cell = grid(nextCol.id, nextLane);
      if (!cell.length) return;
      const next = cell[Math.min(cell.length - 1, Math.max(0, rowIdx + dr))]!;
      if (liftedId) {
        moveCard(liftedId, nextCol.id, nextLane, cell.findIndex((c) => c.id === next.id) + (dr > 0 ? 1 : 0));
        requestAnimationFrame(() => focusCard(liftedId));
      } else focusCard(next.id);
    };
    switch (e.key) {
      case "ArrowLeft": e.preventDefault(); moveFocus(-1, 0, 0); break;
      case "ArrowRight": e.preventDefault(); moveFocus(1, 0, 0); break;
      case "ArrowUp": e.preventDefault(); if (e.shiftKey && liftedId) moveFocus(0, 0, -1); else moveFocus(0, -1, 0); break;
      case "ArrowDown": e.preventDefault(); if (e.shiftKey && liftedId) moveFocus(0, 0, 1); else moveFocus(0, 1, 0); break;
      case "Enter": if (focusedId && !selectedId) { e.preventDefault(); openCard(focusedId); } break;
      case " ":
        if (focusedId) { e.preventDefault(); setLiftedId(liftedId === focusedId ? null : focusedId); }
        break;
      case "j": case "J": if (selectedId) stepDetails(1); break;
      case "k": case "K": if (selectedId) stepDetails(-1); break;
      case "/": e.preventDefault(); searchRef.current?.focus(); break;
      case "c": case "C": e.preventDefault(); newIssueDefault(); break;
      case "?": e.preventDefault(); setShortcutsOpen(true); break;
    }
  };
}
