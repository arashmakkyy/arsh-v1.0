import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { Play, RotateCcw, Square } from "lucide-react";
import { EnrichCell } from "./cell";
import { EnrichFooter, EnrichHead } from "./parts";
import { ColumnEditor } from "./editor";
import { SAMPLE_ROWS, simulateEnrich } from "./defaults";
import { useEnrich } from "./use-enrich";
import {
  DEFAULT_LABELS,
  type EnrichColumnCell,
  type EnrichColumnDefinition,
  type EnrichColumnLabels,
  type EnrichColumnModel,
  type EnrichColumnRow,
  type EnrichFn,
} from "./types";

export interface EnrichColumnProps {
  title?: string;
  rows?: EnrichColumnRow[];
  defaultColumn?: EnrichColumnDefinition;
  onColumnChange?: (column: EnrichColumnDefinition) => void;
  enrich?: EnrichFn;
  initialCells?: Record<string, EnrichColumnCell>;
  concurrency?: number;
  autoRun?: boolean;
  model?: EnrichColumnModel | null;
  editable?: boolean;
  note?: string;
  labels?: Partial<EnrichColumnLabels>;
  onCellChange?: (row: EnrichColumnRow, cell: EnrichColumnCell) => void;
  onRunComplete?: (cells: Record<string, EnrichColumnCell>) => void;
  className?: string;
}

const ACCENT_VARS =
  "[--ec-accent:var(--accent)] dark:[--ec-accent:oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]";

export function EnrichColumn({
  title = "Target accounts",
  rows = SAMPLE_ROWS,
  defaultColumn = {
    name: "Headcount and funding",
    prompt: "Find the headcount and latest funding round",
  },
  onColumnChange,
  enrich,
  initialCells,
  concurrency = 2,
  autoRun,
  model = { name: "Claude Haiku 5.5", detail: "Web search" },
  editable = true,
  note,
  labels: labelOverrides,
  onCellChange,
  onRunComplete,
  className = "",
}: EnrichColumnProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const simulated = !enrich;
  const [column, setColumn] = useState(defaultColumn);
  const [editing, setEditing] = useState(false);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const autoRanRef = useRef(false);

  const engine = useEnrich({
    rows,
    column,
    enrich: enrich ?? simulateEnrich,
    simulated,
    concurrency,
    initialCells,
    onCellChange,
    onRunComplete,
  });
  const { cells, running, hasRun, announcement, doneCount, failedCount } = engine;
  const shouldAutoRun = autoRun ?? simulated;

  useEffect(() => {
    if (!shouldAutoRun || autoRanRef.current) return;
    const node = rootRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && !autoRanRef.current) {
          autoRanRef.current = true;
          observer.disconnect();
          if (!initialCells || Object.keys(initialCells).length === 0) engine.runAll();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
    // Run once when first in view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldAutoRun]);

  const closeEditor = () => {
    setEditing(false);
    editButtonRef.current?.focus();
  };

  const saveColumn = (next: EnrichColumnDefinition) => {
    setColumn(next);
    setEditing(false);
    onColumnChange?.(next);
    // Re-run with the saved prompt on the next tick, after state settles.
    setTimeout(() => engine.runAll(), 60);
  };

  const runLabel = running
    ? labels.stop
    : hasRun
      ? labels.rerunColumn
      : labels.runColumn;

  return (
    <div
      ref={rootRef}
      className={`w-full max-w-[744px] [container-type:inline-size] ${ACCENT_VARS} ${className}`}
    >
      <section
        aria-label={title}
        className="overflow-hidden rounded-[20px] border border-border-subtle bg-surface text-[13px] leading-5 text-foreground shadow-[0_1px_2px_color-mix(in_oklab,var(--foreground)_4%,transparent)]"
      >
        <div className="flex h-[60px] items-center gap-3 py-3 pe-3 ps-5 max-[440px]:h-[68px] max-[440px]:ps-3">
          <span className="flex min-w-0 items-baseline gap-2">
            <span className="truncate text-sm font-medium leading-6">
              <bdi>{title}</bdi>
            </span>
            <span className="whitespace-nowrap text-xs text-muted max-[560px]:hidden">
              <bdi>
                {rows.length} {labels.rows}
                {(note ?? (simulated ? "sample data" : undefined)) &&
                  ` · ${note ?? "sample data"}`}
              </bdi>
            </span>
          </span>
          <button
            type="button"
            onClick={running ? engine.stop : engine.runAll}
            aria-label={
              running
                ? `Stop running ${column.name}`
                : `${hasRun ? "Re-run" : "Run"} ${column.name} on every row`
            }
            className={`ms-auto flex h-8 min-w-[140px] shrink-0 items-center justify-center gap-2 rounded-[13px] px-3 text-[13px] font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ec-accent) max-[560px]:h-11 ${
              running
                ? "bg-surface-muted text-foreground hover:bg-border-subtle"
                : "bg-(--ec-accent) text-control-thumb hover:brightness-110"
            }`}
          >
            {running ? (
              <Square className="size-3 fill-current" aria-hidden="true" />
            ) : hasRun ? (
              <RotateCcw className="size-3.5" aria-hidden="true" />
            ) : (
              <Play className="size-3.5" aria-hidden="true" />
            )}
            {runLabel}
          </button>
        </div>

        <AnimatePresence initial={false}>
          {editing && (
            <ColumnEditor
              key="editor"
              column={column}
              labels={labels}
              onSave={saveColumn}
              onCancel={closeEditor}
            />
          )}
        </AnimatePresence>

        <div className="border-t border-border-subtle">
          <table className="w-full border-collapse max-[560px]:block">
            <colgroup className="max-[560px]:hidden">
              <col className="w-[223px]" />
              <col />
            </colgroup>
            <EnrichHead column={column} labels={labels} editable={editable} editing={editing} editButtonRef={editButtonRef} onToggleEdit={() => setEditing((value) => !value)} />
            <tbody className="max-[560px]:block">
              {rows.map((row) => {
                const cell = cells[row.id] ?? { status: "idle" as const };
                return (
                  <tr
                    key={row.id}
                    className="h-[45px] border-b border-border-subtle last:border-b-0 max-[560px]:block max-[560px]:h-auto"
                  >
                    <th
                      scope="row"
                      className="border-e border-border-subtle ps-5 pe-3 text-start align-middle font-normal max-[560px]:block max-[560px]:border-e-0 max-[560px]:px-3 max-[560px]:pb-0 max-[560px]:pt-2.5"
                    >
                      <span className="flex items-center gap-2">
                        <span className="flex size-4 shrink-0 items-center justify-center">
                          {row.logo}
                        </span>
                        <span className="font-medium">
                          <bdi>{row.name}</bdi>
                        </span>
                        {row.domain && (
                          <span className="truncate text-xs text-muted max-[560px]:hidden">
                            <bdi>{row.domain}</bdi>
                          </span>
                        )}
                      </span>
                    </th>
                    <td
                      className={`ps-3 pe-2 align-middle transition-colors max-[560px]:block max-[560px]:h-12 max-[560px]:pe-3 max-[560px]:ps-9 ${
                        cell.status === "failed"
                          ? "bg-[color-mix(in_oklab,var(--danger)_4%,transparent)]"
                          : cell.status === "running"
                            ? "bg-[color-mix(in_oklab,var(--ec-accent)_5%,transparent)]"
                            : ""
                      }`}
                    >
                      <EnrichCell row={row} cell={cell} labels={labels} onRun={engine.runOne} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <EnrichFooter model={model} labels={labels} hasRun={hasRun} doneCount={doneCount} failedCount={failedCount} total={rows.length} />
        <span aria-live="polite" className="sr-only">
          {announcement}
        </span>
      </section>
    </div>
  );
}
