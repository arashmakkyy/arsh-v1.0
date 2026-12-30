import { ArrowLeft, CircleAlert, WandSparkles, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { cn } from "./cn";
import type { CellIssue } from "./logic";
import { motionTokens, pickTransition } from "./motion";
import {
  ACCENT_TEXT, Footer, Heading, MUTED, PrimaryButton, RollingNumber, SecondaryButton,
} from "./parts";
import type { ColumnMapping, ImportTarget } from "./types";

export function ReviewStep(props: {
  rows: string[][];
  mappings: ColumnMapping[];
  targets: ImportTarget[];
  issues: Map<string, CellIssue>;
  skippedRows: Set<number>;
  noun: [string, string];
  onEdit: (row: number, col: number, value: string) => void;
  onToggleSkip: (row: number) => void;
  onAutoFix: () => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const reduced = useReducedMotion();
  const [view, setView] = useState<"issues" | "all">("issues");
  const [editing, setEditing] = useState<{ row: number; col: number } | null>(null);
  const [draft, setDraft] = useState("");
  const issueRows = new Set([...props.issues.values()].map((i) => i.row));
  const activeIssueRows = [...issueRows].filter((r) => !props.skippedRows.has(r));
  const readyCount = props.rows.length - activeIssueRows.length - props.skippedRows.size;
  const skipCount = props.rows.length - readyCount;
  const fixableCount = [...props.issues.values()].filter(
    (i) => i.fixable && !props.skippedRows.has(i.row),
  ).length;
  const mappedCols = props.mappings
    .map((mapping, col) => ({ mapping, col }))
    .filter(({ mapping }) => mapping.targetKey);
  const visibleRows = props.rows
    .map((_, row) => row)
    .filter((row) => view === "all" || (issueRows.has(row) && !props.skippedRows.has(row)));
  const targetFor = (key: string | null) => props.targets.find((t) => t.key === key);

  const saveEdit = () => {
    if (editing) props.onEdit(editing.row, editing.col, draft);
    setEditing(null);
  };

  return (
    <>
      <Heading title="Review">
        <RollingNumber value={activeIssueRows.length} /> rows need attention ·{" "}
        <RollingNumber value={readyCount} /> ready
      </Heading>
      <div className="flex flex-wrap items-center gap-3">
        <div
          role="group"
          aria-label="Rows"
          className="flex rounded-full border border-border bg-surface-muted p-[3px]"
        >
          {(
            [
              { key: "issues", label: "Issues", count: activeIssueRows.length },
              { key: "all", label: "All rows", count: props.rows.length },
            ] as const
          ).map((option) => {
            const active = view === option.key;
            return (
              <button
                key={option.key}
                type="button"
                aria-pressed={active}
                onClick={() => setView(option.key)}
                className={cn(
                  "relative h-7 rounded-full px-3 text-xs leading-[1.45] font-medium outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
                  active ? ACCENT_TEXT : "text-secondary",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="import-wizard-segment"
                    transition={pickTransition(reduced, motionTokens.spring.responsive)}
                    className="absolute inset-0 rounded-full bg-surface shadow-[0_1px_2px_oklch(0%_0_0/0.04),0_0_0_1px_var(--border)] dark:bg-surface-raised"
                  />
                )}
                <span className="relative flex items-baseline gap-1.5">
                  {option.label}
                  <span className={MUTED}><RollingNumber value={option.count} /></span>
                </span>
              </button>
            );
          })}
        </div>
        <AnimatePresence>
          {fixableCount > 0 && (
            <motion.span
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={pickTransition(reduced, motionTokens.spring.responsive)}
              className="ms-auto @max-[560px]:ms-0"
            >
              <SecondaryButton onClick={props.onAutoFix} className="@max-[560px]:flex-none">
                <span className="flex items-center gap-2">
                  <WandSparkles size={14} aria-hidden />
                  Fix
                  <RollingNumber value={fixableCount} />
                  formatting issues
                </span>
              </SecondaryButton>
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <div
        role="region"
        aria-label="Rows to review"
        className="max-h-[272px] overflow-auto rounded-[18px] border border-border"
      >
        <table className="w-max min-w-full border-collapse whitespace-nowrap">
          <thead>
            <tr>
              <th className={cn("border-b border-border px-3 py-2 text-start text-xs leading-[1.45] font-medium", MUTED)}>Row</th>
              {mappedCols.map(({ mapping, col }) => (
                <th
                  key={col}
                  className={cn("border-b border-border px-3 py-2 text-start text-xs leading-[1.45] font-medium", MUTED)}
                >
                  {targetFor(mapping.targetKey)?.label}
                </th>
              ))}
              <th className="border-b border-border px-3 py-2">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence initial={false}>
              {visibleRows.map((row) => (
                <motion.tr
                  key={row}
                  layout={!reduced}
                  exit={{ opacity: 0, backgroundColor: "color-mix(in oklab, var(--success) 12%, transparent)" }}
                  transition={pickTransition(reduced, motionTokens.spring.smooth)}
                  className={cn(props.skippedRows.has(row) && "opacity-50")}
                >
                  <td className={cn("border-b border-border-subtle ps-3 align-middle text-xs leading-[1.45]", MUTED)}>
                    {row + 2}
                  </td>
                  {mappedCols.map(({ mapping, col }) => {
                    const target = targetFor(mapping.targetKey);
                    const issue = props.issues.get(`${row}:${col}`);
                    const value = props.rows[row]?.[col] ?? "";
                    const isEditing = editing?.row === row && editing?.col === col;
                    return (
                      <td
                        key={col}
                        className={cn(
                          "border-b border-border-subtle p-0 align-middle",
                          issue && !isEditing && "bg-danger/[0.07]",
                        )}
                      >
                        {isEditing ? (
                          <input
                            autoFocus
                            value={draft}
                            aria-label={`${target?.label}, row ${row + 2}`}
                            onChange={(e) => setDraft(e.target.value)}
                            onBlur={saveEdit}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") saveEdit();
                              if (e.key === "Escape") setEditing(null);
                            }}
                            className="h-10 w-full min-w-32 rounded-[10px] border border-accent bg-surface px-3 text-[13px] outline-none"
                          />
                        ) : (
                          <button
                            type="button"
                            aria-label={`Edit ${target?.label}, row ${row + 2}${issue ? `, ${issue.message}` : ""}`}
                            onClick={() => { setEditing({ row, col }); setDraft(value); }}
                            className="grid min-h-10 w-full content-center px-3 py-1.5 text-start text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/40"
                          >
                            <span className="flex items-center gap-1.5">
                              {issue && <CircleAlert size={14} className="shrink-0 text-danger" aria-hidden />}
                              {value.trim() === "" ? (
                                <span className={MUTED}>Empty</span>
                              ) : (
                                <bdi dir="ltr" className="truncate">{value}</bdi>
                              )}
                            </span>
                            {issue && (
                              <span className="ps-5 text-xs leading-[1.45] text-danger">{issue.message}</span>
                            )}
                          </button>
                        )}
                      </td>
                    );
                  })}
                  <td className="border-b border-border-subtle p-0 align-middle">
                    <button
                      type="button"
                      aria-label={`${props.skippedRows.has(row) ? "Unskip" : "Skip"} row ${row + 2}`}
                      aria-pressed={props.skippedRows.has(row)}
                      onClick={() => props.onToggleSkip(row)}
                      className="grid h-8 w-10 place-items-center rounded-[13px] border border-transparent text-secondary outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/40"
                    >
                      <X size={16} aria-hidden />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
        {visibleRows.length === 0 && (
          <p className={cn("px-4 py-8 text-center text-[13px]", MUTED)}>
            No rows need attention.
          </p>
        )}
      </div>
      <Footer>
        <SecondaryButton onClick={props.onBack}>
          <ArrowLeft size={16} className="rtl:-scale-x-100" aria-hidden /> Back
        </SecondaryButton>
        <PrimaryButton disabled={readyCount === 0} onClick={props.onNext} className="ms-auto">
          Import <RollingNumber value={readyCount} />{" "}
          {readyCount === 1 ? props.noun[0] : props.noun[1]} · skip{" "}
          <RollingNumber value={skipCount} />
        </PrimaryButton>
      </Footer>
    </>
  );
}
