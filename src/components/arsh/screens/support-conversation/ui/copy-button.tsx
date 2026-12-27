"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { cn } from "../cn";
import { supportLabels } from "../labels";

type CopyState = "idle" | "copied" | "error";

/** Icon button that copies a value and confirms with a check or error glyph. */
export function CopyButton({ value, label, className }: { value: string; label: string; className?: string }) {
  const [state, setState] = useState<CopyState>("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  function finish(next: CopyState) {
    setState(next);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setState("idle"), 1800);
  }

  function handleCopy() {
    const clipboard = typeof navigator !== "undefined" ? navigator.clipboard : undefined;
    if (clipboard?.writeText) {
      clipboard.writeText(value).then(
        () => finish("copied"),
        () => finish("error"),
      );
      return;
    }
    finish("error");
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={supportLabels.panel.copy(label)}
      className={cn(
        "inline-grid h-[30px] w-7 flex-none cursor-pointer place-items-center rounded-lg text-muted outline-none transition-colors duration-150 hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus",
        className,
      )}
    >
      <span className="col-start-1 row-start-1 grid place-items-center">
        <Copy
          size={14}
          strokeWidth={1.7}
          aria-hidden="true"
          className={cn(
            "col-start-1 row-start-1 transition-opacity duration-150",
            state === "idle" ? "opacity-100" : "opacity-0",
          )}
        />
        <Check
          size={14}
          strokeWidth={2}
          aria-hidden="true"
          className={cn(
            "col-start-1 row-start-1 text-success transition-opacity duration-150",
            state === "copied" ? "opacity-100" : "opacity-0",
          )}
        />
        <X
          size={14}
          strokeWidth={2}
          aria-hidden="true"
          className={cn(
            "col-start-1 row-start-1 text-danger transition-opacity duration-150",
            state === "error" ? "opacity-100" : "opacity-0",
          )}
        />
      </span>
      <span role="status" className="sr-only">
        {state === "copied" ? supportLabels.panel.copied(label) : state === "error" ? supportLabels.panel.copyFailed : ""}
      </span>
    </button>
  );
}
