import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft } from "lucide-react";
import { cn } from "./cn";
import { EnterKeyIcon, GhostButton, MatrixGlyph, OptionCard, RestartIcon } from "./parts";
import { DoneView, SetupView } from "./views";
import { motionTokens } from "./motion";
import { useOnboardingSurvey } from "./use-survey";
import type { OnboardingSurveyProps } from "./types";

export function OnboardingSurvey(props: OnboardingSurveyProps) {
  const s = useOnboardingSurvey(props);
  const { questions, total, step, setStep, answers, setupDone, setSetupDone, setupError, setSetupError } = s;
  const { finishing, pressed, announce, phase, question, picked, progress, steps, reduced } = s;
  const { rootRef, optionRefs, navigated, pick, advance, skip, back, restart, stopPlaying, finish } = s;
  const { doneTitle, doneDescription, finishLabel, className } = s;
  const meta = phase === "question" ? `Question ${step + 1} of ${total}` : phase === "setup" ? "Setting up" : "Ready";
  const ctaLabel = phase === "setup" ? (setupError ? "Try again" : "Setting up") : phase === "done" ? finishLabel : "Continue";
  const ctaDisabled = phase === "question" ? !picked : phase === "setup" ? !setupError : finishing;

  return (
    <section
      ref={rootRef}
      aria-label={props["aria-label"] ?? "Onboarding survey"}
      onPointerDown={stopPlaying}
      className={cn("@container w-full max-w-[600px] text-[13px] leading-[18.85px] tracking-[-0.065px] text-foreground", className)}
    >
      <div className="rounded-[20px] border border-border bg-surface p-6 @max-[440px]:rounded-[14px] @max-[440px]:p-4">
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          aria-label="Survey progress"
          className="h-1 overflow-hidden rounded-full bg-[color:color-mix(in_oklab,var(--foreground)_7%,transparent)]"
        >
          <motion.div
            className="h-full origin-left rounded-full bg-[color:var(--accent)] rtl:origin-right"
            animate={{ scaleX: progress }}
            initial={false}
            transition={reduced ? { duration: 0 } : motionTokens.spring.gentle}
            style={{ width: "100%" }}
          />
        </div>
        <div className="mt-2 flex h-8 items-center justify-between gap-3">
          <span className="text-[12px] leading-[17.4px] text-muted">
            <bdi dir="auto">{meta}</bdi>
          </span>
          <GhostButton onClick={skip} hidden={phase !== "question"}>
            <bdi>Skip</bdi>
          </GhostButton>
        </div>
        <div className="mt-3 rounded-[16px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={phase === "question" ? question.id : phase}
              initial={{ opacity: 0, y: reduced ? 0 : 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
            >
              {phase === "question" ? (
                <>
                  <div className="flex flex-col gap-1">
                    <h3 className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.225px]">
                      <bdi dir="auto">{question.title}</bdi>
                    </h3>
                    {question.description ? (
                      <p className="text-[13px] leading-5 text-muted">
                        <bdi dir="auto">{question.description}</bdi>
                      </p>
                    ) : null}
                  </div>
                  <div role="radiogroup" aria-label={question.title} className="mt-4 grid grid-cols-2 gap-2 @max-[440px]:grid-cols-1">
                    {question.options.map((option, index) => (
                      <OptionCard
                        key={option.value}
                        option={option}
                        index={index}
                        selected={picked === option.value}
                        tabbable={picked ? picked === option.value : index === 0}
                        pressed={pressed === String(index + 1)}
                        onPick={() => pick(option.value)}
                        refCallback={(el) => (optionRefs.current[index] = el)}
                      />
                    ))}
                  </div>
                </>
              ) : phase === "setup" ? (
                <SetupView steps={steps} setupDone={setupDone} setupError={setupError} reduced={reduced} />
              ) : (
                <DoneView questions={questions} answers={answers} doneTitle={doneTitle} doneDescription={doneDescription} onEdit={(index) => { navigated.current = true; setStep(index); }} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="mt-6 flex h-8 items-center justify-between gap-3">
          {phase === "done" ? (
            <GhostButton onClick={restart} className="-ms-3">
              <RestartIcon />
              <bdi>Start over</bdi>
            </GhostButton>
          ) : (
            <GhostButton onClick={back} hidden={phase === "setup" || step === 0} className="-ms-3">
              <ChevronLeft size={16} strokeWidth={1.6} className="rtl:rotate-180" aria-hidden="true" />
              <bdi>Back</bdi>
            </GhostButton>
          )}
          <button
            type="button"
            disabled={ctaDisabled}
            aria-keyshortcuts={phase === "question" ? "Enter" : undefined}
            onClick={() => (phase === "question" ? advance() : phase === "setup" ? (setSetupError(null), setSetupDone((d) => d)) : finish())}
            className={cn(
              "flex h-8 items-center gap-2 rounded-[13px] border border-[color:var(--accent)] bg-[color:var(--accent)] px-3 text-[13px] leading-[18.85px] font-medium text-white transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--accent)]",
              ctaDisabled && phase === "question" && "opacity-[0.52]",
              pressed === "enter" && "scale-[0.97]",
            )}
          >
            {phase === "setup" && !setupError ? (
<MatrixGlyph state="active" onAccent />
            ) : null}
            <bdi dir="auto">{finishing ? "Opening…" : ctaLabel}</bdi>
            {phase === "question" ? <EnterKeyIcon /> : null}
          </button>
        </div>
        <p aria-live="polite" className="sr-only">
          {announce}
        </p>
      </div>
    </section>
  );
}
