import { useEffect, useRef, useState } from "react";
import { isIsoDay, isNumeric, parse } from "./data-grid-model";
import { Calendar } from "./calendar";
import type { DataGridColumn, DataGridRow, DataGridValue } from "./types";

export interface Editing {
  r: number;
  c: number;
  initial: string;
  /** Arrow keys commit and move (typed entry) vs move the caret (F2 / Enter / double click). */
  commitOnArrow: boolean;
}

export function CellEditor({
  column,
  row,
  editing,
  options,
  style,
  onCommit,
  onCancel,
}: {
  column: DataGridColumn;
  row: DataGridRow;
  editing: Editing;
  options: string[];
  style: React.CSSProperties;
  onCommit: (value: DataGridValue, move: { dr: number; dc: number } | null) => void;
  onCancel: () => void;
}) {
  const [text, setText] = useState(editing.initial);
  const [invalid, setInvalid] = useState(false);
  const [shake, setShake] = useState(0);
  const [listOpen, setListOpen] = useState(column.type === "select");
  const [highlight, setHighlight] = useState(() => Math.max(0, options.indexOf(String(row[column.key] ?? ""))));
  const [calOpen, setCalOpen] = useState(false);
  const [dirty, setDirty] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = `dg-list-${column.key}`;
  const filtered =
    column.type === "select" && dirty
      ? options.filter((o) => o.toLowerCase().includes(text.trim().toLowerCase()))
      : options;

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.focus();
    if (!editing.commitOnArrow && column.type !== "select") input.select();
    else input.setSelectionRange(input.value.length, input.value.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tryCommit = (move: { dr: number; dc: number } | null, raw = text) => {
    const parsed = parse(raw, column, options);
    if (!parsed.ok) {
      setInvalid(true);
      setShake((n) => n + 1);
      return false;
    }
    onCommit(parsed.value, move);
    return true;
  };

  return (
    <div className="absolute z-40" style={style}>
      <div
        key={shake}
        className={shake ? "animate-[dg-shake_.3s_ease]" : undefined}
        style={shake ? { animationName: "dg-shake" } : undefined}
      >
        <style>{`@keyframes dg-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}`}</style>
        <input
          ref={inputRef}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setDirty(true);
            setInvalid(false);
            if (column.type === "select") {
              setListOpen(true);
              setHighlight(0);
            }
          }}
          onBlur={() => {
            if (!calOpen) tryCommit(null);
          }}
          aria-label={`${column.label}, ${String(row.id)}`}
          aria-invalid={invalid || undefined}
          role={column.type === "select" || column.type === "date" ? "combobox" : undefined}
          aria-expanded={column.type === "select" ? listOpen : column.type === "date" ? calOpen : undefined}
          aria-controls={column.type === "select" ? listId : undefined}
          aria-activedescendant={column.type === "select" && listOpen ? `${listId}-${highlight}` : undefined}
          className={`h-full w-full select-text rounded-lg border-2 bg-surface px-2.5 text-[13px] shadow-[var(--shadow-raised)] outline-none ${
            invalid ? "border-danger" : "border-accent"
          } ${isNumeric(column) ? "text-end" : ""}`}
          style={{ height: style.height }}
          onKeyDown={(e) => {
            const alt = e.altKey;
            if (e.key === "Escape") {
              e.preventDefault();
              if (listOpen) setListOpen(false);
              else if (calOpen) setCalOpen(false);
              else onCancel();
            } else if (e.key === "Enter") {
              e.preventDefault();
              if (column.type === "select" && listOpen && filtered[highlight]) {
                tryCommit({ dr: e.shiftKey ? -1 : 1, dc: 0 }, filtered[highlight]);
              } else tryCommit({ dr: e.shiftKey ? -1 : 1, dc: 0 });
            } else if (e.key === "Tab") {
              e.preventDefault();
              if (column.type === "select" && listOpen && filtered[highlight])
                tryCommit({ dr: 0, dc: e.shiftKey ? -1 : 1 }, filtered[highlight]);
              else tryCommit({ dr: 0, dc: e.shiftKey ? -1 : 1 });
            } else if (alt && e.key === "ArrowDown") {
              e.preventDefault();
              if (column.type === "select") setListOpen(true);
              if (column.type === "date") setCalOpen(true);
            } else if (column.type === "select" && listOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
              e.preventDefault();
              setHighlight((h) =>
                Math.min(filtered.length - 1, Math.max(0, h + (e.key === "ArrowDown" ? 1 : -1))),
              );
            } else if (editing.commitOnArrow && e.key.startsWith("Arrow")) {
              e.preventDefault();
              const move =
                e.key === "ArrowDown"
                  ? { dr: 1, dc: 0 }
                  : e.key === "ArrowUp"
                    ? { dr: -1, dc: 0 }
                    : e.key === "ArrowRight"
                      ? { dr: 0, dc: document.dir === "rtl" ? -1 : 1 }
                      : { dr: 0, dc: document.dir === "rtl" ? 1 : -1 };
              tryCommit(move);
            }
            e.stopPropagation();
          }}
        />
      </div>
      {column.type === "select" && listOpen && filtered.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          aria-label={`${column.label} options`}
          className="absolute start-0 top-full z-50 mt-1 max-h-64 w-max min-w-full overflow-auto rounded-2xl border border-border bg-surface p-1.5 shadow-[var(--shadow-floating)]"
        >
          {filtered.map((option, i) => (
            <li
              key={option}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={option === row[column.key]}
              className={`flex h-8 cursor-pointer items-center rounded-[10px] px-2.5 text-[13px] whitespace-nowrap ${
                i === highlight ? "bg-surface-muted" : ""
              } ${option === row[column.key] ? "font-medium" : ""}`}
              onMouseDown={(e) => {
                e.preventDefault();
                tryCommit(null, option);
              }}
              onMouseEnter={() => setHighlight(i)}
            >
              {option}
            </li>
          ))}
        </ul>
      )}
      {column.type === "date" && calOpen && (
        <Calendar
          value={isIsoDay(row[column.key]) ? (row[column.key] as string) : null}
          onPick={(isoDay) => {
            setCalOpen(false);
            onCommit(isoDay, null);
          }}
          onClose={() => {
            setCalOpen(false);
            inputRef.current?.focus();
          }}
        />
      )}
    </div>
  );
}

