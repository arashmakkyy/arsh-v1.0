import { useState } from "react";
import { SourceCardsSimulation } from "../../components/arsh/components/source-cards";

const SCENARIOS = [
  { id: "live", label: "Live" },
  { id: "error", label: "Failed" },
  { id: "empty", label: "No results" },
] as const;

export function SourceCardsDemo() {
  const [scenario, setScenario] = useState<(typeof SCENARIOS)[number]["id"]>("live");
  return (
    <div className="mx-auto flex w-full max-w-[744px] flex-col items-center gap-4 px-6 [@media(min-width:560px)]:px-0">
      <div
        role="tablist"
        aria-label="Scenario"
        className="flex rounded-[14px] border border-border-subtle bg-surface-muted p-1"
      >
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={scenario === s.id}
            onClick={() => setScenario(s.id)}
            className={`flex h-[30px] items-center rounded-[10px] px-3 text-[13px] font-medium leading-[18.85px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
              scenario === s.id
                ? "bg-surface text-[light-dark(var(--accent),oklch(from_var(--accent)_max(l,0.72)_c_h))] shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
                : "text-muted hover:text-foreground"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="w-full max-w-[720px]">
        <SourceCardsSimulation scenario={scenario} />
      </div>
    </div>
  );
}
