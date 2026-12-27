import type { ReactNode } from "react";

export interface IconButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}

/** Shared 32px header icon button (ghost, sm) used by the menu and composer faces. */
export function IconButton({ label, onClick, disabled = false, children }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-8 min-w-8 flex-none cursor-pointer touch-manipulation place-items-center rounded-[calc(var(--radius-control)-1px)] border border-transparent bg-transparent p-0 text-secondary outline-none transition-[background-color,color] duration-[var(--duration-fast)] ease-standard focus-visible:bg-surface-muted focus-visible:text-foreground active:bg-surface-muted active:text-foreground disabled:cursor-default disabled:opacity-50 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-muted [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
    >
      {children}
    </button>
  );
}
