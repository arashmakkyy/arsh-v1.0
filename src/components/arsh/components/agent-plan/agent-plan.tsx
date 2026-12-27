"use client";

import { useId } from "react";
import { AnimatePresence, Reorder } from "motion/react";
import { cn } from "./cn";
import { AgentPlanFooter } from "./agent-plan-footer";
import { AgentPlanHeader } from "./agent-plan-header";
import { DraftStep } from "./agent-plan-draft-step";
import { RunStep } from "./agent-plan-run-step";
import { styles } from "./agent-plan.classes";
import { useAgentPlanController } from "./use-agent-plan-controller";
import type { AgentPlanProps } from "./types";

export type {
  AgentPlanModel,
  AgentPlanProps,
  AgentPlanStatus,
  AgentPlanStep,
  AgentPlanStepAction,
  AgentPlanStepState,
} from "./types";
export type { AgentPlanLabels } from "./labels";

export function AgentPlan(props: AgentPlanProps) {
  const plan = useAgentPlanController(props);
  const hintId = useId();
  const draft = plan.status === "draft";
  const stepIds = plan.steps.map(step => step.id);

  return (
    <section
      ref={plan.rootRef}
      className={cn(styles.root, props.className)}
      aria-label={plan.labels.planName(plan.model.name, plan.goal)}
    >
      <AgentPlanHeader
        model={plan.model}
        goal={plan.goal}
        status={plan.status}
        total={plan.total}
        done={plan.done}
        labels={plan.labels}
        reduced={plan.reduced}
      />

      {draft ? (
        <>
          <span id={hintId} className={styles.srOnly}>
            {plan.labels.draftHint}
          </span>
          {plan.steps.length === 0 ? (
            <p className={styles.empty}>{plan.labels.emptyDraft}</p>
          ) : (
            <Reorder.Group
              as="ol"
              axis="y"
              values={stepIds}
              onReorder={plan.handleDragReorder}
              className={styles.draftList}
            >
              <AnimatePresence initial={false}>
                {plan.steps.map((step, index) => (
                  <DraftStep
                    key={step.id}
                    step={step}
                    index={index}
                    count={plan.steps.length}
                    labels={plan.labels}
                    model={plan.model}
                    reduced={plan.reduced}
                    hintId={hintId}
                    onRename={plan.handleRename}
                    onRemove={plan.handleRemove}
                    onMove={plan.handleMove}
                    onDragStart={plan.handleDragStart}
                    onDragEnd={plan.handleDragEnd}
                    onStreamDone={plan.handleStreamDone}
                  />
                ))}
              </AnimatePresence>
            </Reorder.Group>
          )}
        </>
      ) : (
        <ol className={styles.runList}>
          <AnimatePresence initial={false}>
            {plan.steps.map(step => (
              <RunStep
                key={step.id}
                step={step}
                labels={plan.labels}
                model={plan.model}
                status={plan.status}
                reduced={plan.reduced}
                onAction={plan.handleStepAction}
              />
            ))}
          </AnimatePresence>
        </ol>
      )}

      <AgentPlanFooter
        status={plan.status}
        totalTime={plan.totalTime}
        summaryText={plan.summaryText}
        labels={plan.labels}
        reduced={plan.reduced}
        streamingSuggestion={plan.streamingSuggestion}
        canApprove={plan.canApprove}
        showStartOver={plan.showStartOver}
        onAdd={plan.handleAdd}
        onKeepPlanning={plan.handleKeepPlanning}
        onApprove={plan.handleApprove}
        onPauseToggle={plan.handlePauseToggle}
        onStartOver={plan.handleStartOver}
      />

      <p
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={styles.srOnly}
      >
        <span key={plan.live.seq}>{plan.live.text}</span>
      </p>
    </section>
  );
}

export default AgentPlan;
