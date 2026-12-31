import { motion } from "motion/react";
import { AlertCircle, ChevronRight } from "lucide-react";
import { cn } from "./cn";
import { MatrixGlyph } from "./parts";
import type { OnboardingSurveyQuestion } from "./types";

export function SetupView({ steps, setupDone, setupError, reduced }: { steps: string[]; setupDone: number; setupError: string | null; reduced: boolean | null }) {
  return (
  <>
    <div className="flex flex-col gap-1">
      <h3 className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.225px]">
        <motion.span
          className="inline-block bg-clip-text text-transparent"
          style={{
            backgroundImage:
              "linear-gradient(90deg, var(--foreground) 40%, color-mix(in oklab, var(--foreground) 45%, transparent) 50%, var(--foreground) 60%)",
            backgroundSize: "200% 100%",
          }}
          animate={reduced ? undefined : { backgroundPosition: ["120% 0", "-80% 0"] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
        >
          Personalizing your workspace
        </motion.span>
      </h3>
      <p className="text-[13px] leading-5 text-muted">This takes a few seconds.</p>
    </div>
    <ul className="mt-4 flex min-h-[220px] flex-col">
      {steps.map((label, index) => {
        const state = setupError && index === setupDone ? "error" : index < setupDone ? "done"  : index === setupDone ? "active" : index === setupDone + 1 ? "queued" : "pending";
        return (
          <li key={label} className="flex h-12 items-center gap-3">
            {state === "error" ? (
              <AlertCircle size={16} strokeWidth={1.6} className="shrink-0 text-[color:var(--danger,var(--foreground))]" aria-hidden="true" />
            ) : (
              <MatrixGlyph state={state} />
            )}
            <span
              className={cn(
                "truncate text-[13px] leading-5",
                state === "active" && "text-foreground",
                state === "done" && "text-secondary",
                (state === "pending" || state === "queued") && "text-muted",
                state === "error" && "text-foreground",
              )}
            >
              <bdi dir="auto">{state === "error" ? setupError : label}</bdi>
            </span>
            <span className="sr-only">{state === "done" ? "Done" : state === "error" ? "Failed" : ""}</span>
          </li>
        );
      })}
    </ul>
  </>
  );
}

export function DoneView({
  questions,
  answers,
  doneTitle,
  doneDescription,
  onEdit,
}: {
  questions: OnboardingSurveyQuestion[];
  answers: Record<string, string>;
  doneTitle: string;
  doneDescription: string;
  onEdit: (index: number) => void;
}) {
  return (
  <>
    <div className="flex flex-col gap-1">
      <h3 className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.225px]">
        <bdi dir="auto">{doneTitle}</bdi>
      </h3>
      <p className="text-[13px] leading-5 text-muted">
        <bdi dir="auto">{doneDescription}</bdi>
      </p>
    </div>
    <div className="mt-4 flex min-h-[220px] flex-col">
      {questions.map((q, index) => {
        const option = q.options.find((o) => o.value === answers[q.id]);
        return (
          <button
            key={q.id}
            type="button"
            onClick={() => onEdit(index)}
            className="-mx-3 flex h-12 items-center gap-3 rounded-[14px] px-3 text-start transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--accent)]"
          >
            <span className="min-w-0 flex-1 truncate text-muted">
              <bdi dir="auto">{q.label ?? q.title}</bdi>
            </span>
            <span className="flex items-center gap-2 font-medium">
              <span className="flex size-4 items-center text-secondary">{option?.icon}</span>
              <bdi dir="auto">{option?.label ?? "Skipped"}</bdi>
            </span>
            <ChevronRight size={16} strokeWidth={1.6} className="shrink-0 text-muted rtl:rotate-180" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  </>
  );
}
