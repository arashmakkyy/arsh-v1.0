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

export function Controls({ stage, ctx, refs, playing, showControls, showCaption, onToggle, onJump }: ControlsProps) {
  const info = STAGES[stage] ?? STAGES[0]!;
  const short = (i: number) => (i === 2 ? ctx.tld : STAGES[i]!.short);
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
    const group = e.currentTarget.parentElement;
    group?.querySelectorAll<HTMLButtonElement>("[data-step]")[clamped]?.focus();
  };
  return (
    <div className="mx-auto w-full max-w-[640px] px-1">
      {showControls && (
        <div className="mt-2 flex items-start gap-3" role="group" aria-label="Lookup steps">
          <button type="button" onClick={onToggle} aria-pressed={!playing}
            aria-label={playing ? "Pause" : "Play"}
            className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]">
            {playing
              ? <Pause className="size-4" strokeWidth={1.5} />
              : <Play className="size-4 translate-x-px" strokeWidth={1.5} />}
          </button>
          <div className="flex flex-1 gap-1.5">
            {STAGES.map((s, i) => (
              <button key={s.title} type="button" data-step={i}
                aria-label={`Step ${i + 1} of 6: ${s.title}`}
                aria-current={i === stage ? "step" : undefined}
                onClick={() => onJump(i)} onKeyDown={(e) => onKey(e, i)}
                className="group min-w-0 flex-1 rounded-md pt-2 pb-1 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]">
                <span className="relative block h-[3px] overflow-hidden rounded-full bg-border">
                  <span ref={(el) => { refs.scrubFills[i] = el; }}
                    className="absolute inset-y-0 start-0 rounded-full bg-[var(--dns-accent)]"
                    style={{ width: "0%" }} />
                </span>
                <span className={`mt-2 block truncate text-xs leading-4 @max-[560px]:hidden ${
                  i === stage ? "font-medium text-foreground" : "text-secondary group-hover:text-foreground"}`}>
                  <bdi dir="ltr">{short(i)}</bdi>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
      {showCaption && (
        <div aria-hidden="true" className="mt-5 text-center">
          <div key={info.title} className="text-[13px] leading-5 font-medium text-foreground">
            <bdi dir="ltr">{info.title}</bdi>
          </div>
          <p className="mx-auto mt-0.5 max-w-[520px] text-[13px] leading-5 text-secondary">
            <bdi dir="ltr">{info.caption(ctx)}</bdi>
          </p>
        </div>
      )}
    </div>
  );
}
