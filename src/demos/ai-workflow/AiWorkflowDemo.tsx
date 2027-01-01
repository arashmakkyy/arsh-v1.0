import { useState } from "react";
import { AiWorkflow, workflowSampleSteps } from "../../components/arsh/components/ai-workflow";
import type { WorkflowStep } from "../../components/arsh/components/ai-workflow";

const variants = ["Passes", "Fails", "Loading", "Empty"] as const;
type Variant = (typeof variants)[number];

function failingSteps(): WorkflowStep[] {
  return workflowSampleSteps.map((step) =>
    step.kind === "branch"
      ? {
          ...step,
          paths: step.paths?.map((path) => ({
            ...path,
            steps: path.steps.map((st) =>
              st.id === "create-issue"
                ? { ...st, error: "Linear rejected the request: the Support team needs a project for Urgent issues." }
                : st,
            ),
          })),
        }
      : step,
  );
}

export function AiWorkflowDemo() {
  const [variant, setVariant] = useState<Variant>("Passes");
  return (
    <div className="flex min-h-full w-full flex-col items-center justify-center gap-4 overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="flex rounded-[14px] bg-surface-muted p-1" role="tablist" aria-label="Demo variant">
        {variants.map((v) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={variant === v}
            onClick={() => setVariant(v)}
            className={`h-[30px] rounded-[10px] px-3 text-[13px] font-medium transition-colors ${variant === v ? "bg-surface text-accent shadow-[var(--shadow-resting)]" : "text-muted hover:text-foreground"}`}
          >
            {v}
          </button>
        ))}
      </div>
      <AiWorkflow
        key={variant}
        title="Support triage"
        description="On new email"
        defaultSteps={variant === "Empty" ? [] : variant === "Fails" ? failingSteps() : workflowSampleSteps}
        loading={variant === "Loading"}
      />
    </div>
  );
}
