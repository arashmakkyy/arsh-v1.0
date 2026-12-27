"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";

const BASE =
  "arsh-agent-cursor-button inline-flex h-8 min-h-8 shrink-0 cursor-pointer touch-manipulation select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-[13px] border px-3 text-[13px] font-medium leading-none tracking-normal transition-[color,background-color,border-color,opacity,box-shadow,transform] duration-[var(--duration-fast)] ease-standard [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-[.52] motion-reduce:transition-none [&_svg]:size-3.5 [&_svg]:shrink-0 [@container(max-width:320px)]:px-1.5";

const VARIANTS = {
  ghost:
    "border-transparent bg-transparent text-secondary hover:bg-surface-muted hover:text-foreground active:bg-surface-muted active:text-foreground",
  accent:
    "border-accent bg-accent text-accent-foreground hover:opacity-[.91] hover:shadow-resting active:opacity-[.84]",
} as const;

export interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS;
  children: ReactNode;
}

/** Compact 32px action button used by the header and the review bar. */
export function ActionButton({ variant = "ghost", className, type = "button", children, ...rest }: ActionButtonProps) {
  return (
    <button type={type} className={cn(BASE, VARIANTS[variant], className)} {...rest}>
      {children}
    </button>
  );
}
