import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { cn } from "./cn";
import { RollingCount } from "./count";
import { motionTokens, pickTransition } from "./motion";

export interface SelectionAction {
  /** Button label; also the React key, so keep labels unique. */
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  destructive?: boolean;
}

export interface SelectionToolbarLabels {
  toolbarLabel: string;
  selected: string;
  clearSelection: string;
}

const DEFAULT_LABELS: SelectionToolbarLabels = {
  toolbarLabel: "Selection actions",
  selected: "selected",
  clearSelection: "Clear selection",
};

export interface SelectionToolbarProps {
  /** Number of selected items. The bar mounts above 0 and leaves at 0. */
  count: number;
  /** Bulk actions rendered as buttons after the count. */
  actions: SelectionAction[];
  /** Called by the clear button. Reset your selection here. */
  onClear: () => void;
  /** Singular noun; an s is added when count is not 1. */
  noun?: string;
  labels?: Partial<SelectionToolbarLabels>;
  className?: string;
}

const actionClass =
  "inline-flex h-8 shrink-0 items-center justify-center gap-2 rounded-[14px] border border-transparent px-3 text-[13px] font-medium leading-[18.85px] text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/60 max-[520px]:flex-1";

/**
 * A floating bulk-action bar that appears while items are selected, showing a
 * rolling count, the bulk actions, and a clear button. Position it yourself,
 * for example fixed at the bottom center of a selectable list.
 */
export function SelectionToolbar({
  count,
  actions,
  onClear,
  noun = "item",
  labels,
  className,
}: SelectionToolbarProps) {
  const reduced = useReducedMotion();
  const text = { ...DEFAULT_LABELS, ...labels };
  const visible = count > 0;

  return (
    <div className={cn("w-full", className)}>
      <AnimatePresence initial={false}>
        {visible ? (
          <motion.div
            key="bar"
            role="toolbar"
            aria-label={text.toolbarLabel}
            className="mx-auto flex w-fit max-w-full flex-wrap items-center gap-x-2 gap-y-2 max-[520px]:gap-y-[9px] rounded-[20px] border border-border bg-surface py-1.5 ps-3.5 pe-1.5 shadow-[0_8px_24px_-8px_oklch(0%_0_0/0.1),0_1px_3px_oklch(0%_0_0/0.035)] dark:shadow-[0_10px_28px_-8px_oklch(0%_0_0/0.45)] max-[520px]:w-full"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={
              reduced
                ? { opacity: 0, transition: { duration: 0.12 } }
                : { opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.16, ease: "easeIn" } }
            }
            transition={pickTransition(reduced, motionTokens.spring.responsive)}
          >
            <span className="inline-flex h-8 items-center max-[520px]:order-1 max-[520px]:flex-1">
              <RollingCount count={count} noun={noun} selectedLabel={text.selected} />
            </span>
            <span aria-hidden="true" className="h-5 w-px shrink-0 bg-border max-[520px]:hidden" />
            <span className="flex items-center gap-0.5 max-[520px]:order-3 max-[520px]:w-full max-[520px]:border-t max-[520px]:border-border-subtle max-[520px]:pt-1">
              {actions.map((action) => (
                <button
                  key={action.label}
                  type="button"
                  onClick={action.onClick}
                  className={cn(
                    actionClass,
                    action.destructive &&
                      "text-danger hover:bg-[color:color-mix(in_oklab,var(--danger)_8%,transparent)] hover:text-danger",
                  )}
                >
                  {action.icon ? (
                    <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center [&_svg]:size-4">
                      {action.icon}
                    </span>
                  ) : null}
                  {action.label}
                </button>
              ))}
            </span>
            <button
              type="button"
              onClick={onClear}
              aria-label={text.clearSelection}
              className="grid size-8 shrink-0 place-items-center rounded-[14px] border border-transparent text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/60 max-[520px]:order-2"
            >
              <X aria-hidden="true" className="size-4" strokeWidth={1.5} />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default SelectionToolbar;
