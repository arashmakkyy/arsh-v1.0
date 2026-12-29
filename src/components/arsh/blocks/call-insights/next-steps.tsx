import { Check } from "lucide-react";
import { ACCENT_FILL, cn } from "./cn";
import { SectionHead } from "./parts";
import type { CallNextStep, CallSpeaker } from "./types";

interface Props {
  steps: CallNextStep[];
  speakers: CallSpeaker[];
  company: string;
  done: Record<string, boolean>;
  onToggle: (id: string) => void;
}

export function NextSteps(p: Props) {
  const doneCount = p.steps.filter((s) => p.done[s.id]).length;
  return (
    <div className="border-t border-border-subtle px-6 py-4 @max-[460px]:px-4">
      <SectionHead
        title="Next steps"
        meta={
          <bdi dir="ltr">
            {doneCount} of {p.steps.length} done
          </bdi>
        }
      />
      <ul className="mt-2">
        {p.steps.map((step) => {
          const owner = p.speakers.find((s) => s.id === step.ownerId);
          const isDone = Boolean(p.done[step.id]);
          const first = owner?.name.split(" ")[0] ?? "";
          return (
            <li key={step.id} className="flex min-h-11 items-center gap-3">
              <button
                type="button"
                role="checkbox"
                aria-checked={isDone}
                aria-label={step.label}
                onClick={() => p.onToggle(step.id)}
                className="grid h-11 w-[18px] shrink-0 place-items-center outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
              >
                <span
                  className={cn(
                    "grid size-[18px] place-items-center rounded-[5px] border transition-colors",
                    isDone
                      ? cn(ACCENT_FILL, "border-transparent text-white")
                      : "border-border-strong bg-surface text-transparent",
                  )}
                >
                  <Check size={12} strokeWidth={3} aria-hidden="true" />
                </span>
              </button>
              <span
                className={cn(
                  "min-w-0 flex-1 text-[13px] leading-5",
                  isDone ? "text-muted line-through" : "text-foreground",
                )}
                dir="auto"
              >
                {step.label}
              </span>
              <span className="flex shrink-0 items-center gap-1.5 text-xs text-secondary">
                {owner?.avatar}
                <span className="@max-[460px]:hidden">
                  <bdi dir="ltr">{first}</bdi>
                </span>
                <span className="sr-only">
                  , owner {owner?.name}
                  {owner?.side === "external" ? `, ${p.company}` : ""}
                </span>
              </span>
              <span className="w-12 shrink-0 text-end text-xs text-muted tabular-nums">
                <span className="sr-only">due </span>
                <bdi dir="ltr">{step.due}</bdi>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
