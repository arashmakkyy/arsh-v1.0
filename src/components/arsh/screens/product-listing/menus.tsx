import { Check } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "./cn";

export interface FilterState {
  collections: string[];
  colors: string[];
  sizes: string[];
  price: [number, number] | null;
}

export const EMPTY_FILTERS: FilterState = { collections: [], colors: [], sizes: [], price: null };

export function filterCount(f: FilterState): number {
  return f.collections.length + f.colors.length + f.sizes.length + (f.price ? 1 : 0);
}

export const pill =
  "flex h-8 shrink-0 items-center gap-1.5 rounded-[14px] border border-border-subtle bg-surface px-3 text-[13px] text-foreground outline-none transition hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.97] max-[899px]:h-11";

export function Popover({ open, onClose, children, label }: { open: boolean; onClose: () => void; children: ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!ref.current?.parentElement?.contains(e.target as Node)) onClose();
    };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", key); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div ref={ref} role="dialog" aria-label={label} className="absolute start-0 top-full z-40 mt-1.5 rounded-2xl border border-border bg-surface p-1.5 shadow-xl">
      {children}
    </div>
  );
}

export function MenuRow({ label, count, checked, onClick, icon }: { label: string; count?: number; checked?: boolean; onClick: () => void; icon?: ReactNode }) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={checked}
      onClick={onClick}
      className={cn(
        "flex h-9 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-start text-[13px] outline-none transition hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.04]",
        checked ? "bg-accent/10 text-foreground" : "text-foreground",
      )}
    >
      {icon}
      <span className="flex-1 truncate"><bdi>{label}</bdi></span>
      {count !== undefined && <span className="text-xs text-muted tabular-nums" dir="ltr">{count}</span>}
      {checked && <Check size={15} strokeWidth={2} className="text-accent" aria-hidden="true" />}
    </button>
  );
}

