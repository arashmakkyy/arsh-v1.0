import type { ButtonHTMLAttributes, ReactNode } from "react";
import { focusRing } from "../classes";

type Variant = "primary" | "secondary" | "ghost" | "accentSoft";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-accent-foreground hover:bg-accent-strong",
  secondary: "border border-border-subtle bg-surface text-foreground hover:bg-surface-muted",
  ghost: "text-secondary hover:bg-surface-muted hover:text-foreground",
  accentSoft: "bg-accent/10 text-accent-strong dark:text-accent hover:opacity-90",
};

export function Button({
  variant = "secondary",
  className = "",
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; children: ReactNode }) {
  return (
    <button
      type="button"
      className={`inline-flex h-8 shrink-0 items-center justify-center gap-2 rounded-[14px] px-3 text-sm transition-colors ${variants[variant]} ${focusRing} disabled:pointer-events-none disabled:opacity-50 ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
