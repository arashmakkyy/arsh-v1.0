"use client";

import { ArrowLeft, CircleAlert } from "lucide-react";
import type { FormEvent, ReactNode } from "react";
import type { TeamSwitcherLabels } from "./types";

export function ViewShell({
  title,
  labels,
  onBack,
  children,
  footer,
  onSubmit,
}: {
  title: string;
  labels: TeamSwitcherLabels;
  onBack: () => void;
  children: ReactNode;
  footer: ReactNode;
  onSubmit: (event: FormEvent) => void;
}) {
  return (
    <form onSubmit={onSubmit} className="flex h-full flex-col" noValidate>
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-border-subtle ps-2 pe-4">
        <button
          type="button"
          aria-label={labels.back}
          onClick={onBack}
          className="flex size-8 items-center justify-center rounded-[13px] text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:shadow-[var(--focus-ring)]"
        >
          <ArrowLeft
            className="size-4 rtl:-scale-x-100"
            strokeWidth={1.5}
            aria-hidden
          />
        </button>
        <span className="text-[13px] leading-5 font-medium text-foreground">
          <bdi dir="auto">{title}</bdi>
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-4">{children}</div>
      <div className="flex h-14 shrink-0 items-center justify-end gap-2 border-t border-border-subtle px-3">
        {footer}
      </div>
    </form>
  );
}

export function ErrorLine({ text }: { text: string }) {
  return (
    <p
      role="alert"
      className="flex items-center gap-1.5 text-xs leading-4 text-danger"
    >
      <CircleAlert className="size-3.5 shrink-0" strokeWidth={1.5} aria-hidden />
      <bdi dir="auto">{text}</bdi>
    </p>
  );
}

