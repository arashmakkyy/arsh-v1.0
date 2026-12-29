import { AnimatePresence, motion } from "motion/react";
import { CircleAlert, Pencil, Sparkles } from "lucide-react";
import { ClaudeLogo } from "../../lib/brand-icons";
import type { RefObject } from "react";
import type { EnrichColumnDefinition, EnrichColumnLabels, EnrichColumnModel } from "./types";

interface FooterProps {
  model: EnrichColumnModel | null;
  labels: EnrichColumnLabels;
  hasRun: boolean;
  doneCount: number;
  failedCount: number;
  total: number;
}

export function EnrichFooter({ model, labels, hasRun, doneCount, failedCount, total }: FooterProps) {
  return (
<div className="flex h-11 items-center gap-3 border-t border-border-subtle px-5 text-xs text-muted max-[440px]:px-4">
  {model && (
    <span className="flex min-w-0 items-center gap-2">
      <span className="flex size-3.5 shrink-0 items-center justify-center">
        {model.mark ?? <ClaudeLogo size={14} />}
      </span>
      <span className="truncate text-secondary">
        <bdi>
          {model.name}
          {model.detail && (
            <span className="text-muted max-[560px]:hidden">{" · "}{model.detail}</span>
          )}
        </bdi>
      </span>
    </span>
  )}
  <span className="ms-auto flex shrink-0 items-center gap-3 tabular-nums">
    {hasRun || doneCount > 0 ? (
      <>
        <span className="flex items-center gap-1">
          <span className="relative inline-block h-4 w-2 overflow-hidden">
            <AnimatePresence initial={false}>
              <motion.span
                key={doneCount}
                className="absolute inset-0 text-center"
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -10, opacity: 0 }}
                transition={{ duration: 0.24 }}
              >
                {doneCount}
              </motion.span>
            </AnimatePresence>
          </span>
          {`of ${total} ${labels.doneOf}`}
        </span>
        {failedCount > 0 && (
          <span className="flex items-center gap-1 text-[oklch(from_var(--tone-rose)_calc(l+0.01)_calc(c*1.17)_25)]">
            <CircleAlert className="size-3.5" aria-hidden="true" />
            {failedCount} {labels.failedCount}
          </span>
        )}
      </>
    ) : (
      labels.notRunYet
    )}
  </span>
</div>
  );
}

interface HeadProps {
  column: EnrichColumnDefinition;
  labels: EnrichColumnLabels;
  editable: boolean;
  editing: boolean;
  editButtonRef: RefObject<HTMLButtonElement | null>;
  onToggleEdit: () => void;
}

export function EnrichHead({ column, labels, editable, editing, editButtonRef, onToggleEdit }: HeadProps) {
  return (
<thead className="max-[560px]:block">
  <tr className="h-[60px] border-b border-border-subtle max-[560px]:block max-[560px]:h-auto">
    <th
      scope="col"
      className="border-e border-border-subtle ps-5 pe-3 text-start align-middle text-xs font-normal text-muted max-[560px]:hidden"
    >
      {labels.company}
    </th>
    <th scope="col" className="ps-3 pe-2 text-start align-middle font-normal max-[560px]:block max-[560px]:px-3">
      <span className="flex items-start gap-2 max-[560px]:py-2">
        <Sparkles
          className="mt-0.5 size-4 shrink-0 text-(--ec-accent)"
          aria-hidden="true"
        />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-medium">
            <bdi>{column.name}</bdi>
          </span>
          <span className="text-xs leading-4 text-muted">
            <bdi>{column.prompt}</bdi>
          </span>
        </span>
        {editable && (
          <button
            ref={editButtonRef}
            type="button"
            onClick={onToggleEdit}
            aria-label={`Edit column: ${column.name}`}
            aria-expanded={editing}
            className={`flex h-8 w-7 shrink-0 items-center justify-center rounded-[10px] text-muted transition hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ec-accent) max-[560px]:size-11 ${
              editing ? "bg-surface-muted text-foreground" : ""
            }`}
          >
            <Pencil className="size-3.5" aria-hidden="true" />
          </button>
        )}
      </span>
    </th>
  </tr>
</thead>
  );
}
