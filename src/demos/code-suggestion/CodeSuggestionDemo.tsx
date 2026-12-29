import { useState } from "react";
import { CodeSuggestion } from "../../components/arsh/components/code-suggestion";

const TABS = ["Suggestion", "No changes", "Error"] as const;

export function CodeSuggestionDemo() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Suggestion");
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full flex-col items-center justify-center gap-5 p-6 max-[440px]:p-4"
    >
      <div className="flex rounded-full border border-border-subtle bg-surface-muted p-1">
        {TABS.map(t => (
          <button
            key={t}
            type="button"
            aria-pressed={tab === t}
            onClick={() => setTab(t)}
            className={`h-8 rounded-full px-3.5 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
              tab === t
                ? "bg-surface font-medium text-accent shadow-sm"
                : "text-secondary hover:text-foreground"
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "Suggestion" ? (
        <CodeSuggestion key="suggestion" />
      ) : tab === "No changes" ? (
        <CodeSuggestion
          key="none"
          hunks={[]}
          instruction="Use the shared fetch client"
          onRegenerate={() => setTab("Suggestion")}
        />
      ) : (
        <CodeSuggestion
          key="error"
          hunks={[]}
          status="error"
          error="The model stopped responding."
          onRegenerate={() => setTab("Suggestion")}
        />
      )}
    </div>
  );
}
