import {
  clearRange,
  copySelection,
  fillDown,
  fillRange,
  pasteFromClipboard,
  rangeOf,
  rowsInRange,
} from "./actions";
import type { GridView } from "./use-grid-view";

export function useGridInput(view: GridView) {
  const { grid, nodes, focusGrid, moveTo, startEdit, setFillTarget, maxHeight, rowH, editing } = view;
  const range = rangeOf(grid);
  const { props } = grid;
  const cellPointer = (r: number, c: number, e: React.PointerEvent) => {
    if (e.button !== 0) return;
    focusGrid();
    if (e.shiftKey) moveTo(r, c, true);
    else {
      grid.setAnchor({ r, c });
      grid.setFocus({ r, c });
      if (e.pointerType === "mouse") {
        const move = (ev: PointerEvent) => {
          const target = document.elementFromPoint(ev.clientX, ev.clientY)?.closest("[id^='dg-cell-']");
          const m = target ? /^dg-cell-(\d+)-(\d+)$/.exec(target.id) : null;
          if (m) grid.setFocus({ r: Number(m[1]), c: Number(m[2]) });
        };
        const up = () => {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
      }
    }
  };

  const fillStart = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (grid.readOnly) return;
    const move = (ev: PointerEvent) => {
      const target = document.elementFromPoint(ev.clientX, ev.clientY)?.closest("[id^='dg-cell-']");
      const m = target ? /^dg-cell-(\d+)-(\d+)$/.exec(target.id) : null;
      if (!m) return;
      const r = Number(m[1]);
      const c = Number(m[2]);
      const base = rangeOf(grid);
      const dr = r > base.r2 ? r - base.r2 : r < base.r1 ? base.r1 - r : 0;
      const dc = c > base.c2 ? c - base.c2 : c < base.c1 ? base.c1 - c : 0;
      setFillTarget(
        dr >= dc
          ? { ...base, r1: Math.min(base.r1, r), r2: Math.max(base.r2, r) }
          : { ...base, c1: Math.min(base.c1, c), c2: Math.max(base.c2, c) },
      );
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setFillTarget((target) => {
        if (target) fillRange(grid, nodes, target);
        return null;
      });
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (editing) return;
    const mod = e.metaKey || e.ctrlKey;
    const { anchor, focus } = grid;
    const pageRows = Math.max(1, Math.floor(maxHeight / rowH) - 2);
    const rtl = document.dir === "rtl";
    const handled = () => e.preventDefault();
    if (mod && e.key.toLowerCase() === "a") {
      handled();
      grid.setAnchor({ r: 0, c: 0 });
      grid.setFocus({ r: nodes.length - 1, c: grid.visibleColumns.length - 1 });
    } else if (mod && e.key.toLowerCase() === "c") {
      handled();
      void copySelection(grid, nodes, false);
    } else if (mod && e.key.toLowerCase() === "x") {
      handled();
      void copySelection(grid, nodes, true);
    } else if (mod && e.key.toLowerCase() === "v") {
      handled();
      void pasteFromClipboard(grid, nodes);
    } else if (mod && e.key.toLowerCase() === "z") {
      handled();
      if (e.shiftKey) grid.redo();
      else grid.undo();
    } else if (mod && e.key.toLowerCase() === "y") {
      handled();
      grid.redo();
    } else if (mod && e.key.toLowerCase() === "d") {
      handled();
      fillDown(grid, nodes);
    } else if (e.key === " " && e.ctrlKey) {
      handled();
      grid.setAnchor({ r: 0, c: anchor.c });
      grid.setFocus({ r: nodes.length - 1, c: focus.c });
    } else if (e.key === " " && e.shiftKey && props.rowSelection !== false) {
      handled();
      const ids = rowsInRange(nodes, grid, range).map(({ row }) => row.id);
      const allOn = ids.every((id) => grid.selectedIds.includes(id));
      grid.setSelectedIds(
        allOn ? grid.selectedIds.filter((id) => !ids.includes(id)) : [...new Set([...grid.selectedIds, ...ids])],
      );
    } else if (e.key.startsWith("Arrow")) {
      handled();
      const dr = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
      let dc = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (rtl) dc = -dc;
      if (e.altKey && e.key === "ArrowDown") {
        const col = grid.visibleColumns[anchor.c];
        if (col?.type === "select") startEdit(anchor.r, anchor.c);
        return;
      }
      const base = e.shiftKey ? focus : anchor;
      moveTo(
        mod && dr ? (dr > 0 ? nodes.length - 1 : 0) : base.r + dr,
        mod && dc ? (dc > 0 ? grid.visibleColumns.length - 1 : 0) : base.c + dc,
        e.shiftKey,
      );
    } else if (e.key === "Home" || e.key === "End") {
      handled();
      const c = e.key === "Home" ? 0 : grid.visibleColumns.length - 1;
      const r = mod ? (e.key === "Home" ? 0 : nodes.length - 1) : (e.shiftKey ? focus : anchor).r;
      moveTo(r, c, e.shiftKey);
    } else if (e.key === "PageDown" || e.key === "PageUp") {
      handled();
      const base = e.shiftKey ? focus : anchor;
      moveTo(base.r + (e.key === "PageDown" ? pageRows : -pageRows), base.c, e.shiftKey);
    } else if (e.key === "Enter" || e.key === "F2") {
      handled();
      startEdit(anchor.r, anchor.c);
    } else if (e.key === "Delete" || e.key === "Backspace") {
      handled();
      if (!grid.readOnly) clearRange(grid, nodes);
    } else if (e.key === "Escape") {
      handled();
      if (anchor.r !== focus.r || anchor.c !== focus.c) grid.setFocus(anchor);
      else if (grid.selectedIds.length) grid.setSelectedIds([]);
    } else if (e.key.length === 1 && !mod && !e.altKey) {
      handled();
      startEdit(anchor.r, anchor.c, e.key);
    }
  };

  return { cellPointer, fillStart, onKeyDown };
}
