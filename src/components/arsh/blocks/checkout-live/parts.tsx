import type { ReactNode } from "react";
import { cn } from "./cn";

export const inputCls =
  "h-[38px] w-full rounded-[14px] border border-border bg-surface px-4 text-[13px] text-foreground outline-none transition-colors placeholder:text-muted focus:border-accent aria-[invalid=true]:border-danger";

export function Field({ id, label, error, children, className }: {
  id: string; label: string; error?: string; children: ReactNode; className?: string;
}) {
  return (
    <div className={cn("grid content-start gap-1", className)}>
      <label htmlFor={id} className="flex h-5 items-center text-xs leading-5 text-muted">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-danger">{error}</p>
      ) : null}
    </div>
  );
}

export function SectionHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex min-h-5 items-center justify-between gap-3">
      <h3 className="text-[13px] font-medium text-foreground">{title}</h3>
      {children}
    </div>
  );
}
