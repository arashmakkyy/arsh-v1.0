import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { format, rowMatcher, sortRows } from "./data-grid-model";
import type {
  DataGridColumn,
  DataGridDensity,
  DataGridFilters,
  DataGridProps,
  DataGridRow,
  DataGridSort,
} from "./types";

export type ViewNode =
  | { kind: "row"; id: string; level: number }
  | { kind: "group"; key: string; label: string; count: number; level: number; ids: string[]; expanded: boolean };

export interface CellPos {
  r: number;
  c: number;
}

function useControlled<T>(value: T | undefined, fallback: T, onChange?: (v: T) => void) {
  const [inner, setInner] = useState(fallback);
  const current = value !== undefined ? value : inner;
  const set = useCallback(
    (v: T) => {
      if (value === undefined) setInner(v);
      onChange?.(v);
    },
    [value, onChange],
  );
  return [current, set] as const;
}

export function useGridState(props: DataGridProps) {
  const { columns, dataSource } = props;
  const [rows, setRows] = useControlled(props.rows, props.defaultRows ?? [], props.onRowsChange);
  const [sort, setSort] = useControlled<DataGridSort[]>(props.sort, props.defaultSort ?? [], props.onSortChange);
  const [filters, setFilters] = useControlled<DataGridFilters>(
    props.filters,
    props.defaultFilters ?? {},
    props.onFiltersChange,
  );
  const [selectedIds, setSelectedIds] = useControlled<string[]>(
    props.selectedRowIds,
    props.defaultSelectedRowIds ?? [],
    props.onSelectedRowIdsChange,
  );
  const [hidden, setHidden] = useControlled<string[]>(
    props.hiddenColumns,
    props.defaultHiddenColumns ?? columns.filter((c) => c.hidden).map((c) => c.key),
    props.onHiddenColumnsChange,
  );
  const [pinned, setPinned] = useControlled<string[]>(
    props.pinnedColumns,
    props.defaultPinnedColumns ??
      (columns.some((c) => c.pinned) ? columns.filter((c) => c.pinned).map((c) => c.key) : columns[0] ? [columns[0].key] : []),
    props.onPinnedColumnsChange,
  );
  const [density, setDensity] = useControlled<DataGridDensity>(
    props.density,
    props.defaultDensity ?? "standard",
    props.onDensityChange,
  );
  const [groupBy, setGroupBy] = useControlled<string[]>(props.groupBy, props.defaultGroupBy ?? [], props.onGroupByChange);
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const deferredFilters = useDeferredValue(filters);
  const [widths, setWidths] = useState<Record<string, number>>({});
  const [filterRowOpen, setFilterRowOpen] = useState(() => Object.keys(props.defaultFilters ?? {}).length > 0);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [anchor, setAnchor] = useState<CellPos>({ r: 0, c: 0 });
  const [focus, setFocus] = useState<CellPos>({ r: 0, c: 0 });
  const [message, setMessage] = useState("");
  const [flash, setFlash] = useState<Set<string>>(new Set());
  const undoStack = useRef<DataGridRow[][]>([]);
  const redoStack = useRef<DataGridRow[][]>([]);
  const [, bumpHistory] = useState(0);

  const visibleColumns = useMemo(() => {
    const vis = columns.filter((c) => !hidden.includes(c.key));
    return [...vis.filter((c) => pinned.includes(c.key)), ...vis.filter((c) => !pinned.includes(c.key))];
  }, [columns, hidden, pinned]);
  const pinnedCount = visibleColumns.filter((c) => pinned.includes(c.key)).length;
  const optionsFor = useCallback(
    (col: DataGridColumn): string[] => {
      if (col.options) return col.options;
      const seen = new Set<string>();
      for (const row of rows) {
        const v = row[col.key];
        if (v !== null && v !== undefined && v !== "") seen.add(String(v));
        if (seen.size >= 200) break;
      }
      return [...seen];
    },
    [rows],
  );

  const rowsById = useMemo(() => new Map(rows.map((r) => [r.id, r])), [rows]);
  const idsKey = useMemo(() => rows.map((r) => r.id).join(","), [rows]);
  const viewKey = useMemo(
    () => JSON.stringify([sort, deferredFilters, deferredSearch, groupBy, idsKey]),
    [sort, deferredFilters, deferredSearch, groupBy, idsKey],
  );
  const view = useMemo(() => {
    if (dataSource) return { nodes: [] as ViewNode[], filteredIds: [] as string[] };
    const matcher = rowMatcher(visibleColumns, deferredFilters, deferredSearch, columns.filter((c) => !hidden.includes(c.key)));
    const kept = matcher ? rows.filter(matcher) : rows;
    const ordered = sortRows(kept, sort, columns);
    const filteredIds = ordered.map((r) => r.id);
    const nodes: ViewNode[] = [];
    const pushGroup = (list: DataGridRow[], depth: number, prefix: string) => {
      if (depth >= groupBy.length) {
        for (const row of list) nodes.push({ kind: "row", id: row.id, level: depth });
        return;
      }
      const key = groupBy[depth]!;
      const col = columns.find((c) => c.key === key);
      const buckets = new Map<string, DataGridRow[]>();
      for (const row of list) {
        const label = col ? format(row[key], col) || "(blank)" : String(row[key] ?? "");
        const bucket = buckets.get(label);
        if (bucket) bucket.push(row);
        else buckets.set(label, [row]);
      }
      for (const [label, bucket] of buckets) {
        const gKey = `${prefix}/${key}=${label}`;
        const expanded = !collapsed.has(gKey);
        nodes.push({ kind: "group", key: gKey, label, count: bucket.length, level: depth, ids: bucket.map((r) => r.id), expanded });
        if (expanded) pushGroup(bucket, depth + 1, gKey);
      }
    };
    pushGroup(ordered, 0, "");
    return { nodes, filteredIds };
    // Snapshot semantics: recompute only when the view key changes, not on edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewKey, collapsed, dataSource]);

  // ---- data source blocks ----
  const [blocks, setBlocks] = useState<Map<number, DataGridRow[]>>(new Map());
  const [remoteCount, setRemoteCount] = useState(0);
  const [remoteTotals, setRemoteTotals] = useState<Record<string, number | null>>({});
  const abortRef = useRef<AbortController | null>(null);
  const blockSize = dataSource?.blockSize ?? 100;
  const queryKey = useMemo(
    () => JSON.stringify([sort, deferredFilters, deferredSearch]),
    [sort, deferredFilters, deferredSearch],
  );
  useEffect(() => {
    if (!dataSource) return;
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    setBlocks(new Map());
    setRemoteCount(0);
  }, [dataSource, queryKey]);
  const ensureRange = useCallback(
    (start: number, end: number) => {
      if (!dataSource) return;
      const first = Math.floor(start / blockSize);
      const last = Math.floor(Math.max(start, end - 1) / blockSize);
      for (let b = first; b <= last; b++) {
        if (blocks.has(b)) continue;
        const signal = abortRef.current?.signal ?? new AbortController().signal;
        const pending = new Map(blocks);
        pending.set(b, []);
        setBlocks(pending);
        dataSource
          .getRows({ start: b * blockSize, end: (b + 1) * blockSize, sort, filters: deferredFilters, search: deferredSearch, signal })
          .then((res) => {
            if (signal.aborted) return;
            setRemoteCount(res.rowCount);
            if (res.totals) setRemoteTotals(res.totals);
            setBlocks((prev) => {
              const next = new Map(prev);
              next.set(b, res.rows);
              while (next.size > 40) next.delete(next.keys().next().value as number);
              return next;
            });
          })
          .catch(() => undefined);
      }
    },
    [dataSource, blockSize, blocks, sort, deferredFilters, deferredSearch],
  );
  const remoteRowAt = useCallback(
    (index: number): DataGridRow | null => blocks.get(Math.floor(index / blockSize))?.[index % blockSize] ?? null,
    [blocks, blockSize],
  );

  const commitRows = useCallback(
    (next: DataGridRow[], flashKeys?: Set<string>, note?: string) => {
      if (dataSource) return;
      undoStack.current = [...undoStack.current.slice(-99), rows];
      redoStack.current = [];
      bumpHistory((n) => n + 1);
      setRows(next);
      if (flashKeys?.size) {
        setFlash(flashKeys);
        window.setTimeout(() => setFlash(new Set()), 950);
      }
      if (note) setMessage(note);
    },
    [rows, setRows, dataSource],
  );
  const undo = useCallback(() => {
    const prev = undoStack.current[undoStack.current.length - 1];
    if (!prev) return;
    undoStack.current = undoStack.current.slice(0, -1);
    redoStack.current = [...redoStack.current, rows];
    bumpHistory((n) => n + 1);
    setRows(prev);
    setMessage("Undone");
  }, [rows, setRows]);
  const redo = useCallback(() => {
    const next = redoStack.current[redoStack.current.length - 1];
    if (!next) return;
    redoStack.current = redoStack.current.slice(0, -1);
    undoStack.current = [...undoStack.current, rows];
    bumpHistory((n) => n + 1);
    setRows(next);
    setMessage("Redone");
  }, [rows, setRows]);

  return {
    props, rows, setRows, sort, setSort, filters, setFilters, selectedIds, setSelectedIds,
    hidden, setHidden, pinned, setPinned, density, setDensity, groupBy, setGroupBy,
    search, setSearch, widths, setWidths, filterRowOpen, setFilterRowOpen,
    collapsed, setCollapsed, anchor, setAnchor, focus, setFocus, message, setMessage,
    flash, visibleColumns, pinnedCount, optionsFor, rowsById, view,
    commitRows, undo, redo, canUndo: undoStack.current.length > 0, canRedo: redoStack.current.length > 0,
    ensureRange, remoteRowAt, remoteCount, remoteTotals, readOnly: Boolean(dataSource),
  };
}

export type GridState = ReturnType<typeof useGridState>;
