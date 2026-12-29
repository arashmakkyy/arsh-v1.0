"use client";

import { useState } from "react";
import { StarterPrompts } from "../../components/arsh/components/starter-prompts";

const STATES = [
  { id: "live", label: "Live" },
  { id: "loading", label: "Loading" },
  { id: "empty", label: "Empty" },
  { id: "failed", label: "Failed" },
] as const;

type DemoState = (typeof STATES)[number]["id"];

export function StarterPromptsDemo() {
  const [state, setState] = useState<DemoState>("live");
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="flex w-full max-w-[720px] flex-col items-center gap-4">
        <StarterPrompts
          key={state}
          greeting="Start a conversation"
          description={null}
          placeholder="Ask anything"
          loading={state === "loading"}
          prompts={state === "empty" ? [] : undefined}
          onSubmit={
            state === "failed"
              ? async () => {
                  await new Promise(resolve => setTimeout(resolve, 900));
                  throw new Error("Couldn't send. Try again.");
                }
              : undefined
          }
        />
        <div className="flex items-center gap-0.5 rounded-[14px] border border-border bg-surface-muted p-[3px]" role="group" aria-label="Demo state">
          {STATES.map(item => {
            const active = state === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setState(item.id)}
                className={`h-[30px] cursor-pointer rounded-[10px] px-3 text-[13px] font-medium leading-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:[outline-color:var(--focus-outline)] ${
                  active ? "bg-surface text-accent shadow-resting" : "text-secondary hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
