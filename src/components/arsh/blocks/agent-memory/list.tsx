import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { fill } from "./labels";
import { motionTokens, pickTransition } from "./motion";
import { MemoryRow } from "./row";
import type { AgentMemoryLabels, MemoryGroup, MemoryItem } from "./types";
import type { Filter } from "./toolbar";
import type { UndoEntry } from "./use-memory";

export function MemoryList({
  scrollRef,
  groups,
  visible,
  undos,
  filter,
  searching,
  query,
  labels,
  editingId,
  saving,
  editError,
  highlightId,
  now,
  undoSeconds,
  onEdit,
  onForget,
  onSave,
  onCancelEdit,
  onUndo,
}: {
  scrollRef: React.RefObject<HTMLDivElement | null>;
  groups: MemoryGroup[];
  visible: MemoryItem[];
  undos: UndoEntry[];
  filter: Filter;
  searching: boolean;
  query: string;
  labels: AgentMemoryLabels;
  editingId: string | null;
  saving: boolean;
  editError: string | null;
  highlightId: string | null;
  now: number;
  undoSeconds: number;
  onEdit: (memory: MemoryItem) => void;
  onForget: (memory: MemoryItem) => void;
  onSave: (memory: MemoryItem, text: string) => void;
  onCancelEdit: (memory: MemoryItem) => void;
  onUndo: (entry: UndoEntry) => void;
}) {
  const reduced = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [visibleIds, setVisibleIds] = useState<Set<string>>(new Set());
  useEffect(() => {
    const root = scrollRef.current;
    const wrap = wrapRef.current;
    if (!root || !wrap) return;
    const observer = new IntersectionObserver(
      (records) => {
        setVisibleIds((prev) => {
          const next = new Set(prev);
          for (const record of records) {
            const id = (record.target as HTMLElement).dataset.memoryRow;
            if (!id) continue;
            if (record.intersectionRatio > 0.85) next.add(id);
            else next.delete(id);
          }
          return next;
        });
      },
      { root, threshold: [0, 0.85, 1] },
    );
    wrap.querySelectorAll("[data-memory-row]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  });
  if (searching && visible.length === 0) {
    return (
      <p className="px-3 py-5 text-[13px] leading-[22px] text-muted">
        {fill(labels.noMatches, { query: query.trim() })}
      </p>
    );
  }
  const shown = groups
    .map((group) => ({
      group,
      rows: visible.filter((m) => m.group === group.id),
      groupUndos: undos.filter(
        (e) => e.memory.group === group.id && (filter === "all" || filter === group.id),
      ),
    }))
    .filter(({ rows, groupUndos, group }) =>
      searching || filter === "all" ? rows.length > 0 || groupUndos.length > 0 : group.id === filter,
    );

  return (
    <div ref={wrapRef}>
      {shown.map(({ group, rows, groupUndos }) => {
        const entries: ({ kind: "row"; memory: MemoryItem } | { kind: "undo"; entry: UndoEntry })[] =
          rows.map((memory) => ({ kind: "row" as const, memory }));
        for (const entry of groupUndos) {
          entries.splice(Math.min(entry.groupIndex, entries.length), 0, { kind: "undo", entry });
        }
        return (
          <section key={group.id} aria-label={group.label}>
            {filter === "all" || searching ? (
              <h3 className="px-3 pb-0.5 pt-2 text-xs font-normal leading-4 text-secondary">
                {group.label} <span className="text-muted">{rows.length}</span>
              </h3>
            ) : null}
            {entries.length === 0 ? (
              <p className="px-3 py-5 text-[13px] leading-[22px] text-muted">{group.empty}</p>
            ) : (
              <ul>
                <AnimatePresence initial={false}>
                  {entries.map((entry) => (
                    <motion.li
                      key={
                        entry.kind === "undo"
                          ? `undo-${entry.entry.memory.id}`
                          : entry.memory.id
                      }
                      data-memory-row={entry.kind === "row" ? entry.memory.id : undefined}
                      layout={!reduced}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={pickTransition(reduced, motionTokens.spring.smooth)}
                      className="overflow-hidden"
                    >
                      {entry.kind === "undo" ? (
                        <MemoryRow
                          memory={entry.entry.memory}
                          state="undo"
                          query=""
                          labels={labels}
                          highlight={false}
                          undoLeft={(entry.entry.expiresAt - now) / 1000}
                          undoTotal={undoSeconds}
                          saving={false}
                          editError={null}
                          onEdit={() => {}}
                          onForget={() => {}}
                          onSave={() => {}}
                          onCancelEdit={() => {}}
                          onUndo={() => onUndo(entry.entry)}
                        />
                      ) : (
                        <MemoryRow
                          memory={entry.memory}
                          state={editingId === entry.memory.id ? "edit" : "read"}
                          query={searching ? query : ""}
                          labels={labels}
                          highlight={highlightId === entry.memory.id}
                          undoLeft={0}
                          undoTotal={undoSeconds}
                          saving={saving}
                          editError={editError}
                          clipped={!visibleIds.has(entry.memory.id)}
                          onEdit={() => onEdit(entry.memory)}
                          onForget={() => onForget(entry.memory)}
                          onSave={(text) => onSave(entry.memory, text)}
                          onCancelEdit={() => onCancelEdit(entry.memory)}
                          onUndo={() => {}}
                        />
                      )}
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
