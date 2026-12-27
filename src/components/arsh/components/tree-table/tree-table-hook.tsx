"use client";

import { useEffect, useMemo, useRef } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import type { Transition } from "motion/react";
import { collectExpandableIds, duration, ease, spring } from "./tree-table-helpers";
import type { Line, TreeTableColumn, TreeTableRow, TreeTableSort } from "./tree-table-helpers";

export function useTreeTable1<T>(params: Record<string, any>) {
  const { arrived, canExpand, expanded, expandedList, focusId, hoverId, kidsOf, loadChildren, loaded, onRowActivate, order, reduced, rootRef, rowRefs, rows, selectable, selected, setArrived, setExpandedList, setFocusId, setLive, setLoaded, setSelectedList, setSort, setStatus, sort, status } = params;
const lines: Line[] = [];
  const walk = (list: TreeTableRow<T>[], depth: number, parentId: string | null, ancestors: string[]) => {
    const sorted = order(list);
    sorted.forEach((row: any, index: any) => {
      const open = expanded.has(row.id);
      const expandable = canExpand(row);
      lines.push({ kind: "row", key: row.id, row: row as TreeTableRow<unknown>, depth, parentId, ancestors, position: index + 1, size: sorted.length, expandable, expanded: open && expandable });
      if (!open || !expandable) return;
      const kids = kidsOf(row);
      const next = [...ancestors, row.id];
      if (kids) walk(kids, depth + 1, row.id, next);
      else lines.push({ kind: status[row.id] === "error" ? "error" : "loading", key: `${row.id}:pending`, parentId: row.id, depth: depth + 1, ancestors: next, position: 1, size: 1 });
    });
  };
  walk(rows, 1, null, []);
  const rowLines = lines.filter((line: any): line is Extract<Line, { kind: "row" }> => line.kind === "row");
  const byId = new Map(rowLines.map((line: any) => [line.key, line]));

  // When children arrive, the first one takes over the loading row's slot instead of both squeezing past each other.
  // The handoff only holds until the expanded set changes, so a later collapse and expand grows rows as usual.
  const handoff = new Set(arrived.at === expandedList ? arrived.ids.filter((id: any) => byId.get(id)?.expanded) : []);

  // Tri-state: a parent is checked when all its known children are, and mixed when only some are.
  const index = useMemo(() => {
    const parent = new Map<string, string | null>(), children = new Map<string, string[]>(), all: string[] = [];
    const visit = (list: TreeTableRow<T>[], parentId: string | null) => list.forEach((row: any) => {
      parent.set(row.id, parentId); all.push(row.id);
      const kids = row.children ?? loaded[row.id];
      if (kids?.length) { children.set(row.id, kids.map((kid: any) => kid.id)); visit(kids, row.id); }
    });
    visit(rows, null);
    return { parent, children, all };
  }, [loaded, rows]);
  const mixed = useMemo(() => {
    const some = new Set<string>();
    const visit = (id: string): boolean => {
      const kids = index.children.get(id);
      let any = selected.has(id);
      kids?.forEach((kid: any) => { if (visit(kid)) any = true; });
      if (any && !selected.has(id)) some.add(id);
      return any;
    };
    rows.forEach((row: any) => visit(row.id));
    return some;
  }, [index, rows, selected]);

  function normalize(next: Set<string>) {
    const settle = (id: string): boolean => {
      const kids = index.children.get(id);
      if (!kids) return next.has(id);
      const states = kids.map(settle);
      if (states.every(Boolean)) next.add(id); else next.delete(id);
      return next.has(id);
    };
    rows.forEach((row: any) => settle(row.id));
    return next;
  }
  function descendants(id: string): string[] { return (index.children.get(id) ?? []).flatMap((kid: any) => [kid, ...descendants(kid)]); }
  function toggleSelect(id: string, on: any = !selected.has(id)) {
    const next = new Set<string>(selected);
    [id, ...descendants(id)].forEach((member: any) => on ? next.add(member) : next.delete(member));
    setSelectedList([...normalize(next)]);
  }
  const allOn = rows.length > 0 && rows.every((row: any) => selected.has(row.id));
  const someOn = !allOn && index.all.some((id: any) => selected.has(id));
  function toggleAll() {
    setSelectedList(allOn ? [] : [...normalize(new Set(index.all))]);
    setLive(allOn ? "Selection cleared" : "All rows selected");
  }

  function fetchChildren(row: TreeTableRow<T>) {
    if (!loadChildren || status[row.id] === "loading") return;
    setStatus((current: any) => ({ ...current, [row.id]: "loading" }));
    setLive("Loading");
    loadChildren(row).then((kids: any) => {
      setLoaded((current: any) => ({ ...current, [row.id]: kids }));
      const at = expandedRef.current;
      setArrived((current: any) => ({ ids: current.at === at ? [...current.ids, row.id] : [row.id], at }));
      setStatus((current: any) => { const next = { ...current }; delete next[row.id]; return next; });
      setLive(`${kids.length} ${kids.length === 1 ? "row" : "rows"} loaded`);
      // Children that arrive under a checked parent start checked.
      if (selectedRef.current.has(row.id)) {
        const add = (list: TreeTableRow<T>[]): string[] => list.flatMap((kid: any) => [kid.id, ...(kid.children ? add(kid.children) : [])]);
        selectRef.current([...new Set([...selectedRef.current, ...add(kids)])]);
      }
    }, () => {
      setStatus((current: any) => ({ ...current, [row.id]: "error" }));
      setLive("Couldn't load rows");
    });
  }
  const selectedRef = useRef(selected);
  const selectRef = useRef(setSelectedList);
  const fetchRef = useRef(fetchChildren);
  const byIdRef = useRef(byId);
  const expandedRef = useRef(expandedList);
  useEffect(() => { expandedRef.current = expandedList; selectedRef.current = selected; selectRef.current = setSelectedList; fetchRef.current = fetchChildren; byIdRef.current = byId; });

  // Rows opened from outside, such as a controlled expand all, still fetch their children.
  const waiting = lines.filter((line: any) => line.kind === "loading" && !status[line.parentId]).map((line: any) => line.parentId).join(" ");
  useEffect(() => {
    if (!waiting) return;
    waiting.split(" ").forEach((id: any) => { const line = byIdRef.current.get(id); if (line) fetchRef.current(line.row as TreeTableRow<T>); });
  }, [waiting]);

  function setOpen(row: TreeTableRow<T>, open: boolean) {
    if (open === expanded.has(row.id)) return;
    const next = new Set(expanded);
    if (open) next.add(row.id); else next.delete(row.id);
    setExpandedList([...next]);
    if (open && !kidsOf(row) && row.hasChildren) fetchChildren(row);
  }

  const expandable = collectExpandableIds(rows, loaded);
  const everyOpen = expandable.length > 0 && expandable.every((id: any) => expanded.has(id));
  function toggleEverything() {
    setExpandedList(everyOpen ? [] : [...new Set([...expandedList, ...expandable])]);
    setLive(everyOpen ? "Collapsed all rows" : "Expanded all rows");
  }

  function cycleSort(column: TreeTableColumn<T>) {
    const next: TreeTableSort | null = sort?.columnId !== column.id ? { columnId: column.id, direction: "ascending" }
      : sort.direction === "ascending" ? { columnId: column.id, direction: "descending" } : null;
    setSort(next);
    setLive(next ? `Sorted by ${column.header.toLowerCase()}, ${next.direction}` : "Sort cleared");
  }

  // Keep a real row focusable, and pull focus up to the nearest ancestor when its row collapses away.
  const current = focusId && byId.has(focusId) ? focusId : null;
  const fallback = focusId && !current ? (() => {
    let id: string | null | undefined = focusId;
    while (id && !byId.has(id)) id = index.parent.get(id);
    return id ?? rowLines[0]?.key ?? null;
  })() : null;
  const tabId = current ?? fallback ?? rowLines[0]?.key ?? null;
  useEffect(() => {
    if (!fallback || !rootRef.current?.contains(document.activeElement)) return;
    setFocusId(fallback);
    rowRefs.current.get(fallback)?.focus({ preventScroll: true });
  }, [fallback]);

  function focusRow(id: string | undefined) {
    if (!id) return;
    setFocusId(id);
    const node = rowRefs.current.get(id);
    node?.focus({ preventScroll: true });
    node?.scrollIntoView({ block: "nearest" });
  }

  function onRowKey(event: ReactKeyboardEvent<HTMLDivElement>, line: Extract<Line, { kind: "row" }>) {
    if (event.target !== event.currentTarget) return;
    const at = rowLines.indexOf(line);
    const row = line.row as TreeTableRow<T>;
    const go = (to: number) => { event.preventDefault(); focusRow(rowLines[Math.max(0, Math.min(rowLines.length - 1, to))]?.key); };
    switch (event.key) {
      case "ArrowDown": return go(at + 1);
      case "ArrowUp": return go(at - 1);
      case "Home": return go(0);
      case "End": return go(rowLines.length - 1);
      case "PageDown": return go(at + 10);
      case "PageUp": return go(at - 10);
      case "ArrowRight":
        event.preventDefault();
        if (line.expandable && !line.expanded) setOpen(row, true);
        else if (line.expanded) focusRow(rowLines[at + 1]?.parentId === line.key ? rowLines[at + 1]!.key : undefined);
        return;
      case "ArrowLeft":
        event.preventDefault();
        if (line.expanded) setOpen(row, false);
        else if (line.parentId) focusRow(line.parentId);
        return;
      case "*": {
        event.preventDefault();
        const siblings = rowLines.filter((other: any) => other.parentId === line.parentId && other.expandable).map((other: any) => other.row as TreeTableRow<T>);
        setExpandedList([...new Set([...expandedList, ...siblings.map((sibling: any) => sibling.id)])]);
        siblings.forEach((sibling: any) => { if (!kidsOf(sibling) && sibling.hasChildren) fetchChildren(sibling); });
        return;
      }
      case " ":
        if (!selectable) return;
        event.preventDefault();
        toggleSelect(line.key);
        return;
      case "Enter":
        event.preventDefault();
        if (status[line.key] === "error") fetchChildren(row);
        else if (line.expandable) setOpen(row, !line.expanded);
        else onRowActivate?.(row);
        return;
      case "a":
        if (selectable && (event.metaKey || event.ctrlKey)) { event.preventDefault(); toggleAll(); }
        return;
    }
  }

  // The branch around the row under the pointer or focus lights its guide, so a deep row shows which parent it belongs to.
  const active = hoverId ?? current;
  const activeBranch = active ? (byId.get(active)?.expanded ? active : byId.get(active)?.parentId) : null;
  const sortKey = sort ? `${sort.columnId}:${sort.direction}` : "none";
  const height: Transition = reduced ? { duration: 0 } : spring.smooth;
  const fade = (delay: number): Transition => reduced ? { duration: duration.instant } : { ...height, opacity: { duration: duration.standard, ease: [...ease.enter], delay } };
  const exit = reduced ? { opacity: 0, transition: { duration: duration.instant } } : { height: 0, opacity: 0, transition: { height, opacity: { duration: duration.fast, ease: [...ease.standard] } } };
  // A loading row whose children just arrived leaves at once; its first child already fills the slot.
  const pendingVariants = (parentId: string) => ({
    leave: (taken?: Set<string>) => taken?.has(parentId) ? { height: 0, opacity: 0, transition: { duration: 0 } } : exit,
  });
  return { activeBranch, allOn, byId, cycleSort, everyOpen, exit, expandable, fade, fetchChildren, handoff, lines, mixed, onRowKey, pendingVariants, rowLines, setOpen, someOn, sortKey, tabId, toggleAll, toggleEverything, toggleSelect };
}
