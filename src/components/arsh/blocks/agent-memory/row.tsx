import * as Tooltip from "@radix-ui/react-tooltip";
import { PencilLine, Trash2 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { fill } from "./labels";
import { motionTokens, pickTransition } from "./motion";
import { Highlighted, PersonOrb } from "./parts";
import { formatDate } from "./sample-data";
import type { AgentMemoryLabels, MemoryItem } from "./types";

export type RowState = "read" | "edit" | "undo";

function IconButton({
  label,
  tooltip,
  onClick,
  buttonRef,
  disabled,
  children,
}: {
  label: string;
  tooltip: string;
  onClick: () => void;
  buttonRef?: React.RefObject<HTMLButtonElement | null>;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <button
          ref={buttonRef}
          type="button"
          disabled={disabled}
          tabIndex={disabled ? -1 : undefined}
          aria-label={label}
          onClick={onClick}
          className="flex size-8 shrink-0 items-center justify-center rounded-[13px] text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
        >
          {children}
        </button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content side="top" sideOffset={6}
          className="z-50 rounded-lg border border-border-subtle bg-surface px-2 py-1 text-xs text-foreground shadow-md">
          {tooltip}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export function MemoryRow({
  memory,
  state,
  query,
  labels,
  highlight,
  undoLeft,
  undoTotal,
  saving,
  editError,
  clipped,
  onEdit,
  onForget,
  onSave,
  onCancelEdit,
  onUndo,
}: {
  memory: MemoryItem;
  state: RowState;
  query: string;
  labels: AgentMemoryLabels;
  highlight: boolean;
  undoLeft: number;
  undoTotal: number;
  saving: boolean;
  editError: string | null;
  clipped?: boolean;
  onEdit: () => void;
  onForget: () => void;
  onSave: (text: string) => void;
  onCancelEdit: () => void;
  onUndo: () => void;
}) {
  const reduced = useReducedMotion();
  const [draft, setDraft] = useState(memory.text);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const undoRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (state === "edit") {
      setDraft(memory.text);
      const area = areaRef.current;
      area?.focus();
      area?.setSelectionRange(area.value.length, area.value.length);
    }
    if (state === "undo") undoRef.current?.focus();
  }, [state, memory.text]);

  const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 },
    transition: { duration: reduced ? 0 : 0.16 } };

  if (state === "undo") {
    const ring = 2 * Math.PI * 7;
    return (
      <motion.div {...fade} className="flex items-center gap-3 px-3 py-2">
        <p className="min-w-0 flex-1 truncate text-[13px] leading-[22px] text-muted">
          <bdi>{fill(labels.forgot, { text: memory.text })}</bdi>
        </p>
        <button
          ref={undoRef}
          type="button"
          onClick={onUndo}
          className="flex h-9 shrink-0 items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--accent)_45%,transparent)] px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden className="-rotate-90">
            <circle cx="8" cy="8" r="7" fill="none" strokeWidth="1.6" className="stroke-border" />
            <circle
              cx="8"
              cy="8"
              r="7"
              fill="none"
              strokeWidth="1.6"
              strokeLinecap="round"
              className="stroke-accent"
              strokeDasharray={ring}
              strokeDashoffset={ring * (1 - Math.max(0, undoLeft) / undoTotal)}
            />
          </svg>
          {labels.undo}
          <span className="tabular-nums text-muted">{Math.ceil(undoLeft)}s</span>
        </button>
      </motion.div>
    );
  }

  if (state === "edit") {
    return (
      <motion.div {...fade} className="px-3 py-2">
        <label className="sr-only" htmlFor={`edit-${memory.id}`}>{fill(labels.editMemory, { text: memory.text })}</label>
        <textarea
          ref={areaRef}
          id={`edit-${memory.id}`}
          value={draft}
          maxLength={200}
          rows={1}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              onSave(draft.trim());
            } else if (e.key === "Escape") {
              e.preventDefault();
              onCancelEdit();
            }
          }}
          className="field-sizing-content max-h-28 min-h-9 w-full resize-none rounded-[10px] border border-accent bg-surface px-3 py-2 text-[13px] leading-[22px] text-foreground outline-none"
        />
        <div className="mt-2 flex items-center gap-2">
          <p className="flex-1 text-xs leading-4 text-muted" role={editError ? "alert" : undefined}>
            {editError ?? labels.editHint}
          </p>
          <button
            type="button"
            onClick={onCancelEdit}
            className="h-8 rounded-full px-3 text-[13px] font-medium text-secondary transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent"
          >
            {labels.cancel}
          </button>
          <button
            type="button"
            disabled={saving || !draft.trim()}
            onClick={() => onSave(draft.trim())}
            className="h-8 rounded-full bg-[oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h)] px-4 text-[13px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {labels.save}
          </button>
        </div>
      </motion.div>
    );
  }

  const sourceLabel = memory.source.kind === "chat" ? labels.fromChat : labels.addedByYou;
  const meta = (
    <>
      {sourceLabel}
      <span aria-hidden> · </span>
      <time dateTime={memory.source.date}>{formatDate(memory.source.date)}</time>
    </>
  );
  return (
    <motion.div
      {...fade}
      className={`group/row relative flex items-start gap-1 rounded-xl px-3 py-2 transition-colors hover:bg-surface-muted focus-within:bg-surface-muted ${
        highlight ? "bg-[color-mix(in_oklab,var(--accent)_6%,transparent)]" : ""
      }`}
      transition={pickTransition(reduced, motionTokens.spring.smooth)}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          {memory.person ? <PersonOrb name={memory.person.name} src={memory.person.src} /> : null}
          <p className="min-w-0 flex-1 text-[13px] leading-[22px] text-foreground">
            <bdi>
              <Highlighted text={memory.text} query={query} />
            </bdi>
          </p>
        </div>
        <p
          className={`text-xs leading-4 text-muted transition-opacity duration-150 ${
            memory.person ? "ps-7" : ""
          } opacity-0 group-hover/row:opacity-100 group-focus-within/row:opacity-100 [@media(hover:none)]:opacity-100`}
        >
          {memory.source.href ? (
            <a href={memory.source.href} className="hover:underline">
              {meta}
            </a>
          ) : (
            meta
          )}
        </p>
      </div>
      <div
        aria-hidden={clipped || undefined}
        className="flex shrink-0 opacity-0 transition-opacity duration-150 group-hover/row:opacity-100 group-focus-within/row:opacity-100 [@media(hover:none)]:opacity-100"
      >
        <IconButton
          label={fill(labels.editMemory, { text: memory.text })}
          tooltip={labels.edit}
          disabled={clipped}
          onClick={onEdit}
        >
          <PencilLine aria-hidden className="size-4" />
        </IconButton>
        <IconButton
          label={fill(labels.forgetMemory, { text: memory.text })}
          tooltip={labels.forget}
          disabled={clipped}
          onClick={onForget}
        >
          <Trash2 aria-hidden className="size-4" />
        </IconButton>
      </div>
    </motion.div>
  );
}
