import { useState } from "react";
import { ModelCard, sampleModels } from "../../components/arsh/components/model-card";

const TABS = [
  { label: "Opus", id: "claude-opus-5-5" },
  { label: "Sonnet", id: "claude-sonnet-5-5" },
  { label: "GPT", id: "gpt-6.1-sol" },
  { label: "Gemini", id: "gemini-4-argon" },
];

export function ModelCardDemo() {
  const [id, setId] = useState(TABS[0]!.id);
  const model = sampleModels.find((m) => m.id === id) ?? sampleModels[0]!;
  return (
    <div className="flex min-h-full w-full flex-col items-center justify-center gap-4 px-6 py-4 sm:p-8" data-accent="blue">
      <div
        role="tablist"
        aria-label="Model"
        className="flex items-center gap-0.5 rounded-[14px] border border-border-subtle bg-surface-muted p-1"
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={id === tab.id}
            onClick={() => setId(tab.id)}
            className={`h-[30px] rounded-[10px] px-3 text-[13px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-focus ${
              id === tab.id
                ? "bg-surface text-accent shadow-sm"
                : "text-muted hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <ModelCard model={model} rivals={sampleModels} />
    </div>
  );
}
