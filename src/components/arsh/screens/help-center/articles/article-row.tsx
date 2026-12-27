import { motion, useReducedMotion } from "motion/react";
import { FileText, GripVertical } from "lucide-react";
import type { HelpArticle } from "../types";
import type { HelpCenterLabels } from "../labels";
import { motionTokens, pickTransition } from "../motion";
import { StatusPill } from "../ui/bits";

export function ArticleRow({
  article,
  categoryName,
  selected,
  labels,
  draggable,
  onSelect,
  onOpen,
  onDragStart,
  onDragOver,
  onDragEnd,
  dragging,
}: {
  article: HelpArticle;
  categoryName?: string;
  selected: boolean;
  labels: HelpCenterLabels;
  draggable: boolean;
  onSelect: () => void;
  onOpen: () => void;
  onDragStart: () => void;
  onDragOver: () => void;
  onDragEnd: () => void;
  dragging: boolean;
}) {
  const reduced = useReducedMotion();
  const status = article.status ?? "published";
  return (
    <motion.div
      layout={!reduced}
      transition={pickTransition(reduced, motionTokens.spring.smooth)}
      role="option"
      aria-selected={selected}
      data-article-id={article.id}
      tabIndex={selected ? 0 : -1}
      onFocus={onSelect}
      onClick={onOpen}
      onDragOver={(event) => {
        if (draggable) {
          event.preventDefault();
          onDragOver();
        }
      }}
      className={`group relative flex min-h-[50px] cursor-pointer items-center gap-2 rounded-[9px] py-1.5 pe-2.5 ps-0.5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/40 ${
        selected ? "bg-surface-muted" : "hover:bg-surface-muted"
      } ${dragging ? "z-10 bg-surface shadow-floating ring-1 ring-border" : ""}`}
    >
      <span
        role="button"
        aria-label={labels.dragToReorder}
        title={labels.dragToReorder}
        draggable={draggable}
        onClick={(event) => event.stopPropagation()}
        onDragStart={(event) => {
          event.dataTransfer.effectAllowed = "move";
          onDragStart();
        }}
        onDragEnd={onDragEnd}
        className={`flex w-3.5 shrink-0 items-center justify-center text-muted ${draggable ? "cursor-grab opacity-0 transition-opacity group-hover:opacity-100 active:cursor-grabbing" : "invisible"}`}
      >
        <GripVertical className="size-3.5" aria-hidden />
      </span>
      <FileText className="size-4 shrink-0 text-muted" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium leading-[19px] text-foreground">{article.title}</span>
        <span className="mt-px flex items-center gap-1.5 truncate text-xs leading-[17px] text-muted">
          {status !== "published" ? <StatusPill status={status} labels={labels} /> : null}
          <span className="truncate">
            {categoryName ?? (status !== "published" ? article.updated : `${(article.author ?? "").split(" ")[0]} · ${article.updated}`)}
          </span>
        </span>
      </span>
    </motion.div>
  );
}
