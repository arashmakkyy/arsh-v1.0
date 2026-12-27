import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { AiSpark, type AiSparkStatus } from "../../components/arsh/components/ai-spark";

const STATUSES: Array<{ id: AiSparkStatus; label: string }> = [
  { id: "idle", label: "Idle" },
  { id: "thinking", label: "Thinking" },
  { id: "generating", label: "Writing" },
  { id: "done", label: "Done" },
  { id: "error", label: "Error" },
];

export function AiSparkDemo() {
  const [status, setStatus] = useState<AiSparkStatus>("thinking");
  const [paused, setPaused] = useState(false);
  return (
    <div className="flex min-h-full w-full flex-col items-center justify-center gap-8 bg-background px-4 py-10 text-foreground">
      <div className="w-full max-w-[580px] sm:rounded-[24px] sm:border sm:border-border sm:bg-surface">
        <div className="flex h-60 items-center justify-center">
          <AiSpark size={120} status={status} paused={paused} />
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 px-4 pb-6">
          <div role="tablist" aria-label="Spark status"
            className="flex items-center gap-0.5 rounded-xl bg-surface-muted p-0.5">
            {STATUSES.map((s) => (
              <button key={s.id} type="button" role="tab" aria-selected={status === s.id}
                onClick={() => setStatus(s.id)}
                className={`h-[30px] rounded-[10px] px-1.5 text-[13px] font-medium leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-3 ${
                  status === s.id ? "bg-surface text-accent shadow-resting" : "text-muted hover:text-foreground"
                }`}>
                {s.label}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Resume animation" : "Pause animation"}
            className="flex h-8 w-9 items-center justify-center rounded-[13px] text-secondary transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-11">
            {paused ? <Play size={16} strokeWidth={1.5} /> : <Pause size={16} strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      <div className="hidden flex-wrap items-center justify-center gap-x-8 gap-y-4 sm:flex">
        <AiSpark variant="pill" status={status} paused={paused} />
        <AiSpark variant="pill" status="thinking" label="Searching 4 sources" paused={paused} announce={false} />
        <AiSpark variant="avatar" size={32} status={status} paused={paused} announce={false} />
        <p className="text-sm text-secondary">
          <AiSpark size="1em" tone="inherit" status="generating" paused={paused} announce={false} /> Drafting a reply to Maya Chen
        </p>
      </div>
      <div className="hidden items-end gap-6 sm:flex" aria-hidden="true">
        {[12, 16, 24, 32, 48, 64].map((n) => (
          <AiSpark key={n} size={n} status={status} paused={paused} announce={false} />
        ))}
        <AiSpark size={32} tone="foreground" status="idle" announce={false} />
        <AiSpark size={32} tone="muted" status="idle" twinkle={false} announce={false} />
      </div>
    </div>
  );
}
