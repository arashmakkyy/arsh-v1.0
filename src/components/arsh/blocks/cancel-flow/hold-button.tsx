import { Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "./cn";

const HOLD_MS = 1200;

/** Press-and-hold destructive confirm; fill sweeps while held, release resets. */
export function HoldButton({
  label,
  onComplete,
  onHoldingChange,
  className,
}: {
  label: string;
  onComplete: () => void;
  onHoldingChange?: (holding: boolean) => void;
  className?: string;
}) {
  const [progress, setProgress] = useState(0);
  const raf = useRef<number | null>(null);
  const start = useRef(0);
  const done = useRef(false);

  const stop = () => {
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = null;
    onHoldingChange?.(false);
    if (!done.current) setProgress(0);
  };

  const begin = () => {
    if (raf.current || done.current) return;
    start.current = performance.now() - progress * HOLD_MS;
    onHoldingChange?.(true);
    const tick = (now: number) => {
      const p = Math.min(1, (now - start.current) / HOLD_MS);
      setProgress(p);
      if (p >= 1) {
        done.current = true;
        raf.current = null;
        onHoldingChange?.(false);
        onComplete();
        return;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  useEffect(
    () => () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    },
    [],
  );

  const content = (filled: boolean) => (
    <span
      className={cn(
        "relative z-10 inline-flex items-center gap-2 px-4",
        filled ? "text-white" : "text-foreground",
      )}
    >
      <Trash2 size={15} strokeWidth={1.5} aria-hidden />
      {label}
    </span>
  );

  return (
    <button
      type="button"
      aria-label={label}
      aria-describedby="cancel-flow-hold-hint"
      className={cn(
        "relative inline-flex h-8 shrink-0 touch-none items-center justify-center overflow-hidden rounded-[14px] border border-border bg-surface text-[13px] font-medium whitespace-nowrap outline-none select-none focus-visible:ring-2 focus-visible:ring-accent/40",
        className,
      )}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        begin();
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          begin();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") stop();
      }}
      onBlur={stop}
      onContextMenu={(e) => e.preventDefault()}
    >
      {content(false)}
      <span
        aria-hidden
        className="absolute inset-y-0 start-0 overflow-hidden bg-accent"
        style={{ width: `${progress * 100}%` }}
      >
        <span className="absolute inset-y-0 start-0 flex items-center">{content(true)}</span>
      </span>
      <span className="sr-only">
        Press and hold for 1.2 seconds to confirm. With a keyboard, hold Space or Enter.
      </span>
    </button>
  );
}
