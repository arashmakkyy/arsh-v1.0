import type { ButtonHTMLAttributes, ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import { cn } from "./cn";

const FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--surface)]";

export function SecondaryButton({
  children, className, ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      type="button"
      {...rest}
      className={cn(
        "flex h-[38px] min-w-0 cursor-pointer items-center justify-center gap-2 rounded-[14px] border border-[color:color-mix(in_oklab,var(--border)_55%,transparent)] bg-surface px-1 text-[13px] leading-[18.85px] font-medium text-foreground transition-colors duration-150 hover:bg-surface-muted disabled:cursor-default disabled:opacity-60",
        FOCUS, className,
      )}
    >
      {children}
    </button>
  );
}

export function PrimaryButton({
  children, busy, className, ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode; busy?: boolean }) {
  return (
    <button
      type="submit"
      {...rest}
      className={cn(
        "flex h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] border border-[color:var(--accent)] bg-[color:var(--accent)] px-4 text-[13px] leading-[18.85px] font-medium text-white transition-[background-color,border-color] duration-150 hover:border-[color:var(--accent-strong)] hover:bg-[color:var(--accent-strong)] disabled:cursor-default",
        "dark:border-[color:color-mix(in_oklab,var(--accent)_82%,white)] dark:bg-[color:color-mix(in_oklab,var(--accent)_82%,white)] dark:hover:border-[color:var(--accent)] dark:hover:bg-[color:var(--accent)]",
        FOCUS, className,
      )}
    >
      {busy ? <LoaderCircle size={16} strokeWidth={1.5} className="animate-spin" aria-hidden="true" /> : null}
      <span className="truncate">{children}</span>
    </button>
  );
}

export function TextButton({
  children, className, ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      type="button"
      {...rest}
      className={cn(
        "flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-[13px] border border-transparent px-1.5 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-secondary transition-colors duration-150 hover:bg-surface-muted hover:text-foreground",
        FOCUS, className,
      )}
    >
      {children}
    </button>
  );
}

export function Divider({ label }: { label: string }) {
  return (
    <div aria-hidden="true" className="flex items-center gap-3 text-xs leading-3 text-muted">
      <span className="h-px flex-1 bg-border" />
      <span>{label}</span>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
