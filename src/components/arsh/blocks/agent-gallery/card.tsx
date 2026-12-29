import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, Check } from "lucide-react";
import {
  ConnectedCheck, GhostButton, Mark, PrimaryButton, SoftButton,
  Spinner, StepFooter, StepHeader, WorkspaceMark,
} from "./parts";
import { Summary } from "./summary";
import { motionTokens } from "./motion";
import { joinNames, type AgentGalleryLabels, type AgentTemplate, type AgentWorkspace } from "./types";

export type CardStep =
  | "summary" | "preview" | "workspace" | "grant" | "connecting" | "error" | "installed";

export interface CardState {
  step: CardStep;
  workspaceId: string;
  connected: number;
  error?: string;
}

export interface CardProps {
  agent: AgentTemplate;
  state: CardState;
  isInstalled: boolean;
  workspaces: AgentWorkspace[];
  labels: AgentGalleryLabels;
  onPreview: () => void;
  onInstallStart: () => void;
  onBack: () => void;
  onCancel: () => void;
  onSelectWorkspace: (id: string) => void;
  onContinue: () => void;
  onAllow: () => void;
  onDone: () => void;
  onOpen: () => void;
}

export function AgentCard(props: CardProps) {
  const { agent, state, labels } = props;
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const firstStep = useRef(true);

  useEffect(() => {
    if (firstStep.current) { firstStep.current = false; return; }
    const el = rootRef.current?.querySelector<HTMLElement>(
      "[data-autofocus], button:not([disabled])",
    );
    el?.focus({ preventScroll: true });
  }, [state.step]);

  const workspace = props.workspaces.find((w) => w.id === state.workspaceId) ?? props.workspaces[0];
  const totalSteps = props.workspaces.length > 1 ? 2 : 1;

  return (
    <article
      ref={rootRef}
      aria-label={agent.name}
      onKeyDown={(e) => {
        if (e.key === "Escape" && state.step !== "summary") {
          e.stopPropagation();
          props.onCancel();
        }
      }}
      className="group relative h-[176px] overflow-hidden rounded-[10px] border border-border-subtle bg-surface"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={state.step}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 2 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.12 : 0.16, ease: motionTokens.ease.standard }}
          className="absolute inset-0 flex flex-col p-4"
        >
          {state.step === "summary" && <Summary {...props} />}
          {state.step === "preview" && (
            <>
              <StepHeader title={agent.name} meta={labels.sampleRun} />
              <ul className="mt-2 flex flex-col">
                {(agent.preview ?? []).slice(0, 3).map((s, i) => (
                  <li key={i} className="flex h-6 items-center gap-2.5 text-[13px] leading-[18px] text-secondary">
                    <Mark>{s.mark}</Mark>
                    <span className="sr-only">{s.label}:</span>
                    <span dir="auto" className="truncate">{s.text}</span>
                  </li>
                ))}
              </ul>
              <StepFooter>
                <SoftButton onClick={props.onBack}>{labels.back}</SoftButton>
                <PrimaryButton onClick={props.onInstallStart}>{labels.install}</PrimaryButton>
              </StepFooter>
            </>
          )}
          {state.step === "workspace" && (
            <>
              <StepHeader title={labels.installTo} meta={labels.stepOf(1, totalSteps)} />
              <div role="radiogroup" aria-label={labels.installTo} className="mt-2 -mx-2 flex max-h-[72px] flex-col gap-1 overflow-y-auto">
                {props.workspaces.map((w, i) => {
                  const selected = w.id === state.workspaceId;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      tabIndex={selected ? 0 : -1}
                      data-autofocus={selected || undefined}
                      onClick={() => props.onSelectWorkspace(w.id)}
                      onKeyDown={(e) => {
                        const dir = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1
                          : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
                        if (!dir) return;
                        e.preventDefault();
                        const next = props.workspaces[(i + dir + props.workspaces.length) % props.workspaces.length];
                        if (next) props.onSelectWorkspace(next.id);
                        requestAnimationFrame(() => {
                          rootRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
                        });
                      }}
                      className={`flex h-8 shrink-0 cursor-pointer items-center gap-2.5 rounded-lg px-2 text-start text-xs leading-[18px] focus-visible:outline-2 focus-visible:outline-accent ${
                        selected ? "bg-[color-mix(in_oklab,var(--accent)_8%,var(--surface))]" : "hover:bg-surface-muted"
                      }`}
                    >
                      <WorkspaceMark />
                      <span dir="auto" className="font-normal text-foreground">{w.name}</span>
                      {w.detail ? <span dir="auto" className="truncate text-muted">{w.detail}</span> : null}
                      {selected ? (
                        <span className="ms-auto text-accent dark:text-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]">
                          <Check size={14} strokeWidth={1.5} />
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
              <StepFooter>
                <GhostButton onClick={props.onCancel}>{labels.cancel}</GhostButton>
                <PrimaryButton onClick={props.onContinue}>{labels.continue}</PrimaryButton>
              </StepFooter>
            </>
          )}
          {(state.step === "grant" || state.step === "connecting" || state.step === "error") && (
            <>
              <StepHeader
                title={labels.allowAccessIn(workspace?.name ?? "")}
                meta={labels.stepOf(totalSteps, totalSteps)}
              />
              <ul className="mt-2 flex flex-col">
                {agent.apps.slice(0, 3).map((app, i) => (
                  <li key={app.name} className="flex h-6 items-center gap-2.5 text-[13px] leading-[18px] text-secondary">
                    <Mark>{app.mark}</Mark>
                    <span className="sr-only">{app.name}:</span>
                    <span dir="auto" className="truncate">{app.scope}</span>
                    <span className="ms-auto">
                      {state.step === "connecting" && i < state.connected ? <ConnectedCheck />
                        : state.step === "connecting" && i === state.connected ? <Spinner /> : null}
                    </span>
                  </li>
                ))}
              </ul>
              {state.step === "error" ? (
                <p className="mt-1 flex items-center gap-1.5 text-xs leading-4 text-danger">
                  <AlertCircle size={14} strokeWidth={1.5} />
                  <span dir="auto">{labels.couldNotConnect}{state.error ? ` — ${state.error}` : ""}</span>
                </p>
              ) : null}
              <StepFooter>
                {state.step === "connecting" ? (
                  <>
                    <span className="me-auto text-xs leading-4 text-muted">
                      <bdi dir="ltr">{labels.connectedOf(Math.min(state.connected, agent.apps.length), agent.apps.length)}</bdi>
                    </span>
                    <GhostButton onClick={props.onCancel}>{labels.cancel}</GhostButton>
                    <PrimaryButton disabled aria-disabled="true">
                      <Spinner />{labels.connecting}
                    </PrimaryButton>
                  </>
                ) : state.step === "error" ? (
                  <>
                    <GhostButton onClick={props.onCancel}>{labels.cancel}</GhostButton>
                    <PrimaryButton onClick={props.onAllow}>{labels.tryAgain}</PrimaryButton>
                  </>
                ) : (
                  <>
                    <GhostButton onClick={props.onBack}>{labels.back}</GhostButton>
                    <PrimaryButton onClick={props.onAllow}>{labels.allow}</PrimaryButton>
                  </>
                )}
              </StepFooter>
            </>
          )}
          {state.step === "installed" && (
            <>
              <StepHeader
                title={
                  <span className="flex items-center gap-2">
                    <span className="text-[oklch(0.55_0.16_150)] dark:text-[oklch(0.72_0.16_150)]">
                      <Check size={16} strokeWidth={2} />
                    </span>
                    {labels.installed}
                  </span>
                }
                meta={workspace?.name}
              />
              <p dir="auto" className="mt-2 text-[13px] leading-[18px] text-secondary">
                {labels.liveConnected(agent.name, joinNames(agent.apps.map((a) => a.name)))}
              </p>
              <StepFooter>
                <GhostButton onClick={props.onOpen}>{labels.openAgent}</GhostButton>
                <PrimaryButton onClick={props.onDone}>{labels.done}</PrimaryButton>
              </StepFooter>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </article>
  );
}

