import { useMemo, useState } from "react";
import {
  DictationButton,
  createSimulatedRecognizer,
} from "../../components/arsh/components/dictation-button";

export function DictationButtonDemo() {
  const [blocked, setBlocked] = useState(false);
  const denied = useMemo(
    () => createSimulatedRecognizer({ deny: true }),
    [],
  );
  return (
    <div className="flex min-h-full w-full flex-col items-center justify-center gap-5 p-6">
      <div className="w-[600px] max-w-full">
        <DictationButton
          key={blocked ? "blocked" : "allowed"}
          recognizer={blocked ? denied : undefined}
        />
      </div>
      <div
        role="group"
        aria-label="Microphone permission"
        className="flex rounded-[14px] border border-border-subtle bg-surface-muted p-[3px]"
      >
        {[
          { label: "Mic allowed", value: false },
          { label: "Mic blocked", value: true },
        ].map((option) => (
          <button
            key={option.label}
            type="button"
            aria-pressed={blocked === option.value}
            onClick={() => setBlocked(option.value)}
            className={`h-[30px] cursor-pointer rounded-[11px] px-3 text-[13px] outline-none transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
              blocked === option.value
                ? "bg-surface font-medium text-accent shadow-resting"
                : "text-secondary hover:text-foreground"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
