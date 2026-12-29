import { useState } from "react";
import { ReasoningBlock } from "../../components/arsh/components/reasoning-block";

const TABS = ["Live", "Finished", "Interrupted"] as const;
type Tab = (typeof TABS)[number];

const WEBHOOK = [
  "**Reading the webhook handler**\nEach delivery runs the order handler again.",
  "**Checking retries**\nA slow receipt delays the response and triggers a retry.",
  "**Tracing the second charge**\nAll 37 duplicate charges followed retries with new keys.",
  "**Choosing a fix**\nReuse the invoice ID and queue the receipt.",
].join("\n\n");

const ACCENT =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, 0.72) calc(c * 0.94) h))";

export function ReasoningBlockDemo() {
  const [tab, setTab] = useState<Tab>("Finished");
  const [liveKey, setLiveKey] = useState(0);

  const select = (next: Tab) => {
    if (next === "Live") setLiveKey((k) => k + 1);
    setTab(next);
  };

  return (
    <div className="flex min-h-full w-full flex-col items-center overflow-auto bg-background px-6 pt-[189px] pb-10 font-sans text-foreground sm:pt-[265px]">
      <div
        role="group"
        aria-label="Reasoning state"
        className="flex items-center gap-0.5 rounded-[14px] bg-surface-muted p-[3px]"
      >
        {TABS.map((name) => {
          const active = name === tab;
          return (
            <button
              key={name}
              type="button"
              aria-pressed={active}
              onClick={() => select(name)}
              className={
                "h-[30px] cursor-pointer rounded-[10px] px-3 text-[13px] leading-[18.85px] font-medium transition-colors duration-150 " +
                "focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none " +
                (active ? "bg-surface shadow-resting" : "text-muted hover:text-foreground")
              }
              style={active ? { color: ACCENT } : undefined}
            >
              {name}
            </button>
          );
        })}
      </div>
      <div className="mt-5 w-full max-w-[460px]">
        {tab === "Live" && <ReasoningBlock key={liveKey} />}
        {tab === "Finished" && (
          <ReasoningBlock reasoning={WEBHOOK} status="done" seconds={7} defaultOpen />
        )}
        {tab === "Interrupted" && (
          <ReasoningBlock
            reasoning={WEBHOOK.split("\n\n").slice(0, 2).join("\n\n")}
            status="error"
            error="Connection lost. Try again."
            onRetry={() => select("Live")}
          />
        )}
      </div>
    </div>
  );
}
