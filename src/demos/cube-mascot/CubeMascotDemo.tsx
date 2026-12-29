import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { CubeMascot, type CubeStatus } from "../../components/arsh/components/cube-mascot";

const STATES: { status: CubeStatus; label: string; caption: string }[] = [
  { status: "idle", label: "Idle", caption: "Ask Atlas anything" },
  { status: "thinking", label: "Thinking", caption: "Thinking" },
  { status: "writing", label: "Writing", caption: "Writing the release notes" },
  { status: "done", label: "Done", caption: "Release notes ready" },
  { status: "error", label: "Error", caption: "Repository unavailable" },
];

export function CubeMascotDemo() {
  const [status, setStatus] = useState<CubeStatus | undefined>(undefined);
  const [paused, setPaused] = useState(false);
  const [live, setLive] = useState<CubeStatus>("idle");
  const shown = status ?? live;
  const caption = STATES.find((s) => s.status === shown)?.caption ?? "Ask Atlas anything";
  const playing = status === undefined && !paused;

  return (
    <div className="flex min-h-full w-full items-center justify-center p-4">
      <div className="flex w-full max-w-[560px] flex-col rounded-[20px] border border-transparent bg-transparent p-2 sm:border-border sm:bg-surface">
        <div className="flex h-[208px] items-center justify-center">
          <CubeMascot
            status={status}
            size={160}
            name="Atlas"
            paused={paused}
            onStatusChange={setLive}
          />
        </div>
        <div className="flex h-[38px] items-start justify-center px-3 pt-[7px]">
          <span className="text-[13px] leading-5 text-secondary">{caption}</span>
        </div>
        <div className="flex flex-col items-center gap-2 px-1 py-2 sm:h-[46px] sm:flex-row sm:justify-between sm:border-t sm:border-border-subtle sm:py-0">
          <div
            role="radiogroup"
            aria-label="Mascot state"
            className="flex max-w-full flex-wrap items-center justify-center gap-0.5 rounded-[14px] border border-border bg-surface-muted p-[3px]"
          >
            {STATES.map((s) => {
              const active = shown === s.status;
              return (
                <button
                  key={s.status}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => { setStatus(s.status); setPaused(false); }}
                  className={`h-[30px] shrink-0 rounded-[10px] border px-3 text-[13px] font-medium leading-none transition-colors ${
                    active
                      ? "border-border-subtle bg-surface text-accent shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
                      : "border-transparent text-muted hover:text-foreground"
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => {
              if (status !== undefined) setStatus(undefined);
              else setPaused((p) => !p);
            }}
            className="flex h-8 shrink-0 items-center gap-2 rounded-[13px] px-3 text-[13px] font-medium text-secondary transition-colors hover:bg-surface-muted hover:text-foreground"
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            {playing ? "Pause" : "Play"}
          </button>
        </div>
      </div>
    </div>
  );
}
