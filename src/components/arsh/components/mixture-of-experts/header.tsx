import type { KeyboardEvent } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { RollingNumber } from "./number";
import { FIRST } from "./parts";

export function Header({
  topK,
  onTopK,
  activeParams,
  totalParams,
  playing,
  finished,
  narrow,
  onTogglePlay,
}: {
  topK: 1 | 2;
  onTopK: (topK: 1 | 2) => void;
  activeParams: number;
  totalParams: number;
  playing: boolean;
  finished: boolean;
  narrow: boolean;
  onTogglePlay: () => void;
}) {
  const onKey = (event: KeyboardEvent) => {
    if (["ArrowRight", "ArrowDown"].includes(event.key)) {
      event.preventDefault();
      onTopK(2);
    } else if (["ArrowLeft", "ArrowUp"].includes(event.key)) {
      event.preventDefault();
      onTopK(1);
    } else if (event.key === "Home") {
      event.preventDefault();
      onTopK(1);
    } else if (event.key === "End") {
      event.preventDefault();
      onTopK(2);
    }
  };
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <div
        role="radiogroup"
        aria-label="Experts per token"
        onKeyDown={onKey}
        className="flex rounded-[14px] border border-border-subtle bg-surface-muted p-[3px]"
      >
        {([1, 2] as const).map((k) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={topK === k}
            tabIndex={topK === k ? 0 : -1}
            onClick={() => onTopK(k)}
            className={`relative rounded-[10px] px-3 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[var(--focus-outline)] ${
              narrow ? "h-11" : "h-[30px]"
            } ${topK === k ? "" : "text-muted hover:text-foreground"}`}
            style={topK === k ? { color: FIRST } : undefined}
          >
            {topK === k && (
              <span
                aria-hidden
                className="absolute inset-0 rounded-[10px] border border-border-subtle bg-surface"
              />
            )}
            <bdi dir="ltr" className="relative">
              Top {k}
            </bdi>
          </button>
        ))}
      </div>
      <p className={`text-[13px] ${narrow ? "order-3 w-full" : ""}`}>
        <bdi dir="ltr" className="flex items-center gap-1.5">
          <span className="text-secondary">Active parameters</span>
          <span className="font-medium text-foreground">
            <RollingNumber value={activeParams} />B
          </span>
          <span className="text-secondary">of {totalParams}B</span>
        </bdi>
        <span className="sr-only">
          {activeParams}B of {totalParams}B parameters active per token
        </span>
      </p>
      <button
        type="button"
        aria-label={finished ? "Replay" : playing ? "Pause" : "Play"}
        onClick={onTogglePlay}
        className={`ms-auto grid place-items-center rounded-[13px] border border-border-subtle bg-surface text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-[var(--focus-outline)] ${
          narrow ? "size-11" : "size-8"
        }`}
      >
        {finished ? (
          <RotateCcw size={14} strokeWidth={1.5} aria-hidden />
        ) : playing ? (
          <Pause size={14} strokeWidth={1.5} aria-hidden />
        ) : (
          <Play size={14} strokeWidth={1.5} aria-hidden />
        )}
      </button>
    </div>
  );
}

