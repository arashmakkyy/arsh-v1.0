import type { KeyboardEvent } from "react";
import type { UndoToastRowActionProps, UndoToastRowProps } from "./types";

export function UndoToastRow({
  title, leading, description, meta, actions, shortcuts, label, unread, className = "",
}: UndoToastRowProps) {
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!shortcuts || event.metaKey || event.ctrlKey || event.altKey) return;
    const handler = shortcuts[event.key] ?? shortcuts[event.key.toLowerCase()];
    if (handler) {
      event.preventDefault();
      handler();
    }
  };
  return (
    <div
      data-undo-row=""
      tabIndex={0}
      aria-label={label}
      onKeyDown={onKeyDown}
      className={`group relative flex items-center gap-3 rounded-[14px] px-3 py-[10.5px] outline-none transition-colors hover:bg-surface-muted focus-visible:bg-surface-muted focus-visible:shadow-[var(--focus-ring)] ${className}`}
    >
      {leading}
      <div className="min-w-0 flex-1">
        <div className={`truncate text-[13px] leading-[18.85px] tracking-[-0.005em] text-foreground ${unread ? "font-medium" : ""}`}>
          {title}
        </div>
        {description != null && (
          <div className="truncate text-[13px] leading-[18.85px] tracking-[-0.005em] text-[var(--text-secondary)]">
            {description}
          </div>
        )}
      </div>
      {(meta != null || actions != null) && (
        <div className="relative h-8 w-[66px] shrink-0">
          {meta != null && (
            <span className="absolute end-0 top-1/2 -translate-y-1/2 text-xs leading-[17.4px] whitespace-nowrap text-[var(--text-muted)] transition-opacity duration-150 group-hover:opacity-0 group-focus-within:opacity-0 [@media(hover:none)]:opacity-0">
              {meta}
            </span>
          )}
          {actions != null && (
            <span className="absolute end-0 top-0 flex gap-0.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100">
              {actions}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function UndoToastRowAction({ label, icon, onClick }: UndoToastRowActionProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      className="grid size-8 cursor-pointer place-items-center rounded-[13px] text-[var(--text-secondary)] transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)] hover:text-foreground focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none"
    >
      {icon}
    </button>
  );
}
