import { useState } from "react";
import { LlmCostCalculator } from "../../components/arsh/components/llm-cost-calculator";

const STATES = ["Ready", "Loading", "Error", "Empty"] as const;
type DemoState = (typeof STATES)[number];

export function LlmCostCalculatorDemo() {
  const [state, setState] = useState<DemoState>("Ready");
  return (
    <div className="flex min-h-full w-full justify-center px-6 pt-6 pb-10 sm:pt-10">
      <div className="flex w-full max-w-[720px] flex-col items-center gap-4">
        <LlmCostCalculator
          description="Sample prices · October 2026"
          note=""
          loading={state === "Loading"}
          error={state === "Error" ? "Simulated timeout" : undefined}
          onRetry={() => setState("Ready")}
          models={state === "Empty" ? [] : undefined}
        />
        <div
          role="group"
          aria-label="Demo state"
          className="inline-flex rounded-[14px] border border-border bg-surface-muted p-[3px]"
        >
          <div className="flex gap-[2px]">
            {STATES.map((label) => (
              <button
                key={label}
                type="button"
                aria-pressed={state === label}
                onClick={() => setState(label)}
                className={`relative h-[30px] cursor-pointer rounded-[10px] px-3 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  state === label
                    ? "bg-surface text-accent shadow-[0_1px_2px_oklch(0%_0_0/0.08)] dark:bg-background dark:text-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]"
                    : "text-muted hover:text-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
