import { ArrowLeft, ArrowRight, Check, Layers, Pause, Play, Repeat } from "lucide-react";
import type { ResolvedConfig } from "./types";
import { captionFor } from "./types";
import { clamp01, type RunState } from "./geometry";

const ICONS = [Layers, ArrowRight, ArrowLeft, Repeat, Check];

interface ControlsProps {
  config: ResolvedConfig;
  state: RunState;
  playing: boolean;
  showCaption: boolean;
  onTogglePlay: () => void;
  onPickStage: (stage: number) => void;
}

export function Controls({ config: c, state, playing, showCaption, onTogglePlay, onPickStage }: ControlsProps) {
  return (
    <>
      <div className="flex items-center gap-4 @max-[560px]:gap-1">
        <button type="button" onClick={onTogglePlay}
          aria-label={playing ? "Pause the training run" : "Play the training run"}
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-[13px] border border-border bg-surface text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
          {playing ? <Pause className="size-4" /> : <Play className="size-4 translate-x-px rtl:-translate-x-px" />}
        </button>
        <ol aria-label="Training stages" className="flex min-w-0 flex-1 gap-2 @max-[560px]:gap-0">
          {c.steps.map((name, i) => {
            const Icon = ICONS[i] ?? Check;
            const active = state.stage === i;
            const fill = i < state.stage ? 1 : active ? clamp01(state.stageProgress) : 0;
            return (
              <li key={name} className="min-w-0 flex-1">
                <button type="button" onClick={() => onPickStage(i)}
                  aria-label={`Stage ${i + 1}, ${name}`}
                  aria-current={active ? "step" : undefined}
                  className={`relative flex h-11 w-full cursor-pointer items-center justify-start gap-[7px] px-0 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent @max-[560px]:justify-center ${active ? "text-[var(--mt-accent)]" : "text-secondary hover:text-foreground"}`}>
                  <Icon className="size-3.5 shrink-0 rtl:-scale-x-100" aria-hidden="true" />
                  <span className="@max-[560px]:hidden">{name}</span>
                  <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-border" aria-hidden="true" />
                  <span className="absolute bottom-0 start-0 h-0.5 rounded-full"
                    style={{
                      width: `${fill * 100}%`,
                      background: active ? "var(--mt-accent)" : "var(--text-secondary)",
                    }}
                    aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      {showCaption && (
        <figcaption dir="auto" className="min-h-[37.7px] text-center text-[13px] leading-[18.85px] text-muted @max-[560px]:min-h-[52.2px] @max-[560px]:ps-12 @max-[560px]:text-start @max-[560px]:text-xs">
          <span className="hidden font-medium text-foreground @max-[560px]:inline">
            {c.steps[state.stage]}.{" "}
          </span>
          {captionFor(state.stage, c)}
        </figcaption>
      )}
    </>
  );
}
