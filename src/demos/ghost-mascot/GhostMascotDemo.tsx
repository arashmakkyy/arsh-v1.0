import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { GhostMascot, type GhostStatus } from "../../components/arsh/components/ghost-mascot";

const STATES: { status: GhostStatus; label: string; caption: string }[] = [
  { status: "idle", label: "Idle", caption: "Ready" },
  { status: "listening", label: "Listening", caption: "Listening" },
  { status: "thinking", label: "Thinking", caption: "Thinking" },
  { status: "writing", label: "Writing", caption: "Writing a reply" },
  { status: "done", label: "Done", caption: "Reply ready" },
  { status: "error", label: "Error", caption: "Reply failed" },
];

export function GhostMascotDemo() {
  const [status, setStatus] = useState<GhostStatus | undefined>(undefined);
  const [paused, setPaused] = useState(false);
  const [live, setLive] = useState<GhostStatus>("idle");
  const shown = status ?? live;
  const caption = STATES.find((s) => s.status === shown)?.caption ?? "Ready";

  return (
    <div className="flex min-h-full w-full items-center justify-center p-4">
      <div className="flex w-full max-w-[560px] flex-col rounded-[20px] border border-border bg-surface p-2 max-sm:border-transparent max-sm:bg-transparent">
        <div className="flex h-[200px] items-center justify-center">
          <GhostMascot status={status} size={152} name="Atlas" paused={paused} onStatusChange={setLive} />
        </div>
        <div className="flex h-8 items-center justify-center px-3">
          <span className="text-[13px] leading-5 text-secondary"><bdi>{caption}</bdi></span>
        </div>
        <div className="flex items-center justify-between gap-2 border-t px-2 border-border-subtle pt-2 max-sm:border-transparent">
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
            aria-label={status !== undefined || paused ? "Play" : "Pause"}
            onClick={() => {
              if (status !== undefined) setStatus(undefined);
              else setPaused((p) => !p);
            }}
            className="flex h-8 w-10 shrink-0 items-center justify-center rounded-[13px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground"
          >
            {status !== undefined || paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
        </div>
      </div>
    </div>
  );
}
