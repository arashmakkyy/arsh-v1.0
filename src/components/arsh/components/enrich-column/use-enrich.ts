import { useCallback, useEffect, useRef, useState } from "react";
import type {
  EnrichColumnCell,
  EnrichColumnDefinition,
  EnrichColumnRow,
  EnrichFn,
} from "./types";

interface Options {
  rows: EnrichColumnRow[];
  column: EnrichColumnDefinition;
  enrich: EnrichFn;
  simulated: boolean;
  concurrency: number;
  initialCells?: Record<string, EnrichColumnCell>;
  onCellChange?: (row: EnrichColumnRow, cell: EnrichColumnCell) => void;
  onRunComplete?: (cells: Record<string, EnrichColumnCell>) => void;
}

const IDLE: EnrichColumnCell = { status: "idle" };

export function useEnrich(options: Options) {
  const [cells, setCells] = useState<Record<string, EnrichColumnCell>>(
    () => options.initialCells ?? {},
  );
  const [running, setRunning] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [hasRun, setHasRun] = useState(false);

  const optsRef = useRef(options);
  optsRef.current = options;
  const cellsRef = useRef(cells);
  cellsRef.current = cells;
  const abortRef = useRef<AbortController | null>(null);
  const attemptsRef = useRef<Record<string, number>>({});
  const runTokenRef = useRef(0);

  const setCell = useCallback((row: EnrichColumnRow, cell: EnrichColumnCell) => {
    cellsRef.current = { ...cellsRef.current, [row.id]: cell };
    setCells(cellsRef.current);
    optsRef.current.onCellChange?.(row, cell);
  }, []);

  const runRows = useCallback(
    async (ids: string[]) => {
      const { rows, column, enrich, simulated, concurrency } = optsRef.current;
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const token = ++runTokenRef.current;
      const queue = rows.filter((row) => ids.includes(row.id));
      if (queue.length === 0) return;
      setRunning(true);
      setHasRun(true);
      for (const row of queue) setCell(row, { status: "queued" });
      setAnnouncement(
        `Running ${column.name} on ${queue.length === rows.length ? `all ${rows.length}` : queue.length} rows.` +
          (simulated ? " Simulated with sample values, nothing was sent." : ""),
      );

      let cursor = 0;
      const worker = async (index: number) => {
        if (index > 0) {
          await new Promise((resolve) => setTimeout(resolve, index * 140));
        }
        while (!controller.signal.aborted) {
          const row = queue[cursor++];
          if (!row) return;
          const attempt = (attemptsRef.current[row.id] ?? 0) + 1;
          attemptsRef.current[row.id] = attempt;
          setCell(row, { status: "running", activity: "Searching the web" });
          try {
            const result = await enrich(row, {
              prompt: optsRef.current.column.prompt,
              column: optsRef.current.column,
              signal: controller.signal,
              attempt,
              setActivity: (activity) => {
                if (!controller.signal.aborted && runTokenRef.current === token) {
                  setCell(row, { status: "running", activity });
                }
              },
            });
            if (controller.signal.aborted) return;
            setCell(row, { status: "done", value: result.value, source: result.source });
          } catch (error) {
            if (controller.signal.aborted) return;
            setCell(row, {
              status: "failed",
              error: error instanceof Error ? error.message : "No source found",
            });
          }
        }
      };

      const workers = Array.from(
        { length: Math.max(1, Math.min(concurrency, queue.length)) },
        (_, index) => worker(index),
      );
      await Promise.all(workers);
      if (runTokenRef.current !== token) return;
      setRunning(false);
      if (!controller.signal.aborted) {
        const all = cellsRef.current;
        const done = rows.filter((row) => all[row.id]?.status === "done").length;
        const failed = rows.filter((row) => all[row.id]?.status === "failed").length;
        setAnnouncement(
          `${done} of ${rows.length} rows enriched${failed ? `, ${failed} failed` : ""}.`,
        );
        optsRef.current.onRunComplete?.(all);
      }
    },
    [setCell],
  );

  const runAll = useCallback(() => {
    void runRows(optsRef.current.rows.map((row) => row.id));
  }, [runRows]);

  const runOne = useCallback(
    (id: string) => {
      void runRows([id]);
    },
    [runRows],
  );

  const stop = useCallback(() => {
    runTokenRef.current++;
    abortRef.current?.abort();
    setRunning(false);
    for (const row of optsRef.current.rows) {
      const cell = cellsRef.current[row.id];
      if (cell?.status === "running" || cell?.status === "queued") {
        setCell(row, cell.status === "running" ? { status: "idle" } : IDLE);
      }
    }
    setAnnouncement("Run stopped.");
  }, [setCell]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const doneCount = options.rows.filter(
    (row) => cells[row.id]?.status === "done",
  ).length;
  const failedCount = options.rows.filter(
    (row) => cells[row.id]?.status === "failed",
  ).length;

  return {
    cells,
    running,
    hasRun,
    announcement,
    doneCount,
    failedCount,
    runAll,
    runOne,
    stop,
  };
}
