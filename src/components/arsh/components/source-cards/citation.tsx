import { useContext, type CSSProperties, type MouseEvent } from "react";
import { Ctx } from "./context";
import { hostOf } from "./types";

export interface SourceCitationProps {
  n: number;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
}

export function SourceCitation({ n, onClick, className }: SourceCitationProps) {
  const ctx = useContext(Ctx);
  const source = ctx?.sources[n - 1];
  const active = ctx?.highlighted === n;
  return (
    <button
      type="button"
      aria-label={source ? `Source ${n}: ${source.title}, ${hostOf(source.url)}` : `Source ${n}`}
      aria-pressed={active || undefined}
      onClick={(e) => { ctx?.cite(n); onClick?.(e); }}
      className={`relative mx-0.5 inline-grid h-[17px] min-w-[17px] translate-y-[3px] place-items-center rounded-lg px-1 align-baseline text-xs font-medium leading-[17px] tabular-nums transition-colors after:absolute after:-inset-1.5 after:content-[''] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
        active ? "bg-(--sc-accent-soft) text-(--sc-accent)" : "bg-surface-muted text-secondary hover:text-foreground"
      } ${className ?? ""}`}
      style={{
        "--sc-accent": "light-dark(var(--accent), oklch(from var(--accent) max(l, 0.72) c h))",
        "--sc-accent-soft": "color-mix(in oklch, var(--sc-accent) 12%, transparent)",
      } as CSSProperties}
    >
      {n}
    </button>
  );
}
