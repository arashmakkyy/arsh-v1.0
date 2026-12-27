import type { ReactNode } from "react";
import { cn } from "../cn";

/** Small keycap used in shortcut hints and the shortcuts dialog. */
export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-[18px] min-w-[18px] flex-none items-center justify-center rounded-[5px] border border-border bg-surface-raised px-1 font-sans text-[11px] font-medium leading-none text-secondary tabular-nums shadow-[0_1px_0_var(--border-strong)]",
        className,
      )}
    >
      {children}
    </kbd>
  );
}
