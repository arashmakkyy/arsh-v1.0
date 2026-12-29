"use client";

import { useState } from "react";
import { TrainingRun } from "../../components/arsh/components/training-run";

export function TrainingRunDemo() {
  const [scenario, setScenario] = useState<"healthy" | "oom">("healthy");
  return (
    <div
      data-accent="blue"
      className="mx-auto flex min-h-full w-full max-w-[760px] flex-col items-center justify-center gap-5 px-6 py-10 [@media(max-width:439px)]:px-2"
    >
      <TrainingRun key={scenario} scenario={scenario} />
      <div className="flex rounded-[13px] bg-surface-muted p-[3px]" role="group" aria-label="Scenario">
        {([
          ["healthy", "Healthy run"],
          ["oom", "Out of memory"],
        ] as const).map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={scenario === value}
            onClick={() => setScenario(value)}
            className={`h-[30px] cursor-pointer rounded-[10px] px-3 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
              scenario === value
                ? "bg-surface text-[light-dark(var(--accent),oklch(from_var(--accent)_max(l,min(calc(l+0.14),0.72))_c_h))] shadow-sm"
                : "text-muted hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
