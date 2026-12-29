import { Pause, Play } from "lucide-react";
import { STAGES, type Ctx } from "./timeline";
import type { StageRefs } from "./stage";

interface ControlsProps {
  stage: number;
  ctx: Ctx;
  refs: StageRefs;
  playing: boolean;
  showControls: boolean;
  showCaption: boolean;
  onToggle: () => void;
  onJump: (stage: number) => void;
}

export function Controls({
  stage, ctx, refs, playing, showControls, showCaption, onToggle, onJump,
}: ControlsProps) {
  const info = STAGES[stage] ?? STAGES[0]!;
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    let next: number | null = null;
    if (e.key === "ArrowRight") next = i + (rtl ? -1 : 1);
    else if (e.key === "ArrowLeft") next = i + (rtl ? 1 : -1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = STAGES.length - 1;
    if (next === null) return;
    e.preventDefault();
    const clamped = Math.min(STAGES.length - 1, Math.max(0, next));
    onJump(clamped);
    e.currentTarget.parentElement
      ?.querySelectorAll<HTMLButtonElement>("[data-step]")[clamped]?.focus();
  };
  return (
    <>
      {showControls && (
        <div className="mx-auto mt-4 flex w-full max-w-[640px] items-start gap-3 @max-[640px]:mt-9 @max-[640px]:gap-1"
          role="group" aria-label="Failover steps">
          <button type="button" onClick={onToggle} aria-pressed={!playing}
            aria-label={playing ? "Pause" : "Play"}
            className="flex size-9 shrink-0 items-center justify-center rounded-[13px] border border-border-subtle bg-surface text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)] @max-[640px]:size-11">
            {playing
              ? <Pause className="size-4" strokeWidth={1.5} />
              : <Play className="size-4 translate-x-px" strokeWidth={1.5} />}
          </button>
          <div className="flex flex-1 gap-1.5 @max-[640px]:gap-[3px]">
            {STAGES.map((s, i) => (
              <button key={s.title} type="button" data-step={i}
                aria-label={`Step ${i + 1} of 6: ${s.title}`}
                aria-current={i === stage ? "step" : undefined}
                onClick={() => onJump(i)} onKeyDown={(e) => onKey(e, i)}
                className="group h-11 min-w-0 flex-1 rounded-md pt-2.5 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]">
                <span className="relative block h-[3px] overflow-hidden rounded-[2px] bg-[var(--border)] dark:bg-[var(--surface-muted)]">
                  <span ref={(el) => { refs.scrubFills[i] = el; }}
                    className="absolute inset-y-0 start-0 rounded-[2px] bg-[var(--mrf-accent)]"
                    style={{ width: "0%" }} />
                </span>
                <span className={`mt-2 block truncate text-xs leading-[15.6px] @max-[640px]:hidden ${
                  i === stage
                    ? "text-[var(--mrf-accent-text)]"
                    : "text-[var(--text-muted)] group-hover:text-foreground"}`}>
                  <bdi dir="ltr">{s.short}</bdi>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
      {showCaption && (
        <div ref={(el) => { refs.caption = el; }} aria-hidden="true"
          className="mx-auto mt-4 flex min-h-[58.5px] w-full max-w-[560px] flex-col items-center gap-0.5 px-4 text-center @max-[640px]:min-h-[77.4px] @max-[640px]:max-w-[272px]">
          <span className="text-[13px] leading-[18.85px] font-medium text-foreground">
            <bdi dir="ltr">{info.title}</bdi>
          </span>
          <span className="text-[13px] leading-[18.85px] text-secondary">
            <bdi dir="ltr">{info.caption(ctx)}</bdi>
          </span>
        </div>
      )}
    </>
  );
}
