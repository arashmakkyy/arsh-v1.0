import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRef } from "react";
import { cn } from "./cn";
import { Footer, StatusPill, Stepper, headerTitle } from "./parts";
import {
  DEFAULT_GUARDRAILS,
  DEFAULT_MODELS,
  DEFAULT_SOURCES,
  DEFAULT_SUGGESTIONS,
  DEFAULT_TONES,
  NorthwindMark,
} from "./sample-data";
import { BehaviorStep } from "./behavior-step";
import { SourcesStep } from "./sources-step";
import { LiveView } from "./live-view";
import { TestStep } from "./test-step";
import { DEFAULT_LABELS, fill, type AiSetupWizardProps } from "./types";
import { useWizard } from "./use-wizard";

export function AiSetupWizard(props: AiSetupWizardProps) {
  const {
    featureName = "Ask Northwind",
    audience = "48 support agents",
    sources = DEFAULT_SOURCES,
    models = DEFAULT_MODELS,
    tones = DEFAULT_TONES,
    guardrails = DEFAULT_GUARDRAILS,
    suggestions = DEFAULT_SUGGESTIONS,
    className,
  } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const reduced = useReducedMotion() ?? false;
  const wizard = useWizard({ props, sources, models, tones, guardrails, suggestions, labels, reduced });
  const directionRef = useRef(1);
  const { step } = wizard;
  const model = models.find((m) => m.id === wizard.modelId) ?? models[0];
  const toneLabel = tones.find((t) => t.value === wizard.tone)?.label ?? wizard.tone;
  const guardrailsOn = guardrails.filter((g) => wizard.guardrailState[g.id]).length;
  const connectedSources = sources.filter((s) => wizard.connectedIds.includes(s.id));
  const documents = connectedSources.reduce((sum, s) => sum + s.count, 0);
  const syncing = sources.filter((s) => {
    const status = wizard.sourceState[s.id]?.status;
    return status === "syncing" || status === "connecting";
  }).length;

  const goTo = (next: number) => {
    directionRef.current = next >= step ? 1 : -1;
    wizard.goTo(next);
  };

  const behavior = fill(labels.guardrailsOn, {
    model: model?.shortName ?? model?.name ?? "",
    tone: toneLabel,
    count: guardrailsOn,
  });
  const footerMeta =
    step === 3
      ? wizard.simulated
        ? labels.simulatedNotLive
        : fill(labels.isLive, { feature: featureName })
      : wizard.liveError && step === 2
        ? wizard.liveError
        : step === 0
          ? syncing > 0
            ? fill(syncing === 1 ? labels.syncingSource : labels.syncingSources, { count: syncing })
            : wizard.connectedIds.length === 0
              ? labels.connectAtLeastOne
              : fill(
                  wizard.connectedIds.length === 1 ? labels.sourceDocuments : labels.sourcesDocuments,
                  { count: wizard.connectedIds.length, documents: documents.toLocaleString("en-US") },
                )
          : step === 1
            ? behavior
            : wizard.asking
              ? fill(labels.answeringWith, { model: model?.shortName ?? model?.name ?? "" })
              : wizard.answer?.elapsed !== undefined
                ? fill(labels.answeredIn, {
                    seconds: wizard.answer.elapsed.toFixed(1),
                    model: model?.shortName ?? model?.name ?? "",
                  })
                : wizard.simulated
                  ? labels.simulatedNotSent
                  : (model?.name ?? "");

  const primary = () => {
    if (step === 3) {
      directionRef.current = -1;
      wizard.editSetup();
    } else if (step === 2) void wizard.goLive();
    else goTo(step + 1);
  };

  const views = [
    <SourcesStep
      key="sources"
      sources={sources}
      sourceState={wizard.sourceState}
      connectedCount={wizard.connectedIds.length}
      labels={labels}
      onConnect={(s) => void wizard.connect(s)}
    />,
    <BehaviorStep
      key="behavior"
      models={models}
      modelId={wizard.modelId}
      tones={tones}
      tone={wizard.tone}
      guardrails={guardrails}
      guardrailState={wizard.guardrailState}
      labels={labels}
      onModel={wizard.setModelId}
      onTone={wizard.setTone}
      onGuardrail={(id, on) => wizard.setGuardrailState((g) => ({ ...g, [id]: on }))}
    />,
    <TestStep
      key="test"
      model={model}
      connectedCount={wizard.connectedIds.length}
      suggestions={suggestions}
      question={wizard.question}
      answer={wizard.answer}
      asking={wizard.asking}
      sources={sources}
      labels={labels}
      onQuestion={wizard.setQuestion}
      onAsk={(q) => void wizard.ask(q)}
      onStop={wizard.stopAsk}
    />,
    <LiveView
      key="live"
      featureName={featureName}
      documents={documents}
      model={model}
      behavior={`${toneLabel} · ${guardrailsOn} guardrails on`}
      sourceMarks={connectedSources}
      labels={labels}
      reduced={reduced}
    />,
  ];

  return (
    <div className="@container w-full">
      <section
        ref={(el) => {
          wizard.rootRef.current = el;
        }}
        aria-label={headerTitle(labels, featureName)}
        onPointerDownCapture={wizard.interact}
        onKeyDownCapture={wizard.interact}
        className={cn(
          "relative mx-auto w-full max-w-[560px] rounded-[24px] border border-border bg-surface text-[13px] leading-5 tracking-[-0.005em] text-foreground shadow-[0_1px_2px_oklch(0_0_0/0.04)]",
          "@max-[480px]:rounded-none @max-[480px]:border-transparent @max-[480px]:bg-transparent @max-[480px]:shadow-none",
          className,
        )}
      >
        <header className="flex items-start justify-between gap-3 px-5 pt-5 @max-[480px]:px-4">
          <div className="flex min-w-0 items-center gap-3">
            {props.logo === undefined ? (
              <span className="shrink-0 text-foreground">
                <NorthwindMark />
              </span>
            ) : props.logo ? (
              <span className="flex size-6 shrink-0 items-center justify-center">{props.logo}</span>
            ) : null}
            <div className="min-w-0">
              <h3 className="truncate font-display text-[15px] leading-[16.5px] font-medium tracking-[-0.01em]">
                <bdi dir="ltr">{headerTitle(labels, featureName)}</bdi>
              </h3>
              <p className="mt-[2px] truncate text-xs leading-4 text-muted">
                <bdi dir="ltr">{audience}</bdi>
              </p>
            </div>
          </div>
          <StatusPill live={step === 3} labels={labels} />
        </header>

        <Stepper step={step} maxStep={wizard.maxStep} labels={labels} onSelect={goTo} />

        <div className="relative mx-4 my-3 h-[324px] @max-[480px]:mx-3 @max-[480px]:h-[364px]">
          <AnimatePresence initial={false} custom={directionRef.current}>
            <motion.section
              key={step}
              custom={directionRef.current}
              initial={{ opacity: 0, x: reduced ? 0 : 32 * directionRef.current }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: reduced ? 0 : -32 * directionRef.current }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { type: "spring", visualDuration: 0.24, bounce: 0 }
              }
              className="absolute inset-0 p-1"
            >
              {views[step]}
            </motion.section>
          </AnimatePresence>
        </div>

        <Footer
          meta={footerMeta}
          metaDanger={Boolean(wizard.liveError && step === 2)}
          showBack={step === 1 || step === 2}
          primaryLabel={
            step === 3
              ? labels.editSetup
              : step === 2
                ? wizard.liveError
                  ? labels.tryAgain
                  : wizard.goingLive
                    ? labels.goingLive
                    : labels.goLive
                : labels.continue
          }
          primaryDisabled={step === 0 && wizard.connectedIds.length === 0}
          primaryBusy={wizard.goingLive}
          primarySecondary={step === 3}
          labels={labels}
          onBack={() => goTo(Math.max(0, step - 1))}
          onPrimary={primary}
        />
        <span aria-live="polite" className="sr-only">
          {wizard.announcement}
        </span>
      </section>
    </div>
  );
}

export default AiSetupWizard;
