"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import { Reorder, motion, useDragControls } from "motion/react";
import { GripVertical, X } from "lucide-react";
import { cn } from "./cn";
import { ModelMark } from "./agent-plan-icons";
import { rowSpring, rowVariants } from "./agent-plan-motion";
import { styles } from "./agent-plan.classes";
import { TitleField } from "./agent-plan-title-field";
import { StreamingText } from "./streaming-text";
import type { AgentPlanLabels } from "./labels";
import type { AgentPlanModel, InternalAgentPlanStep } from "./types";

export interface DraftStepProps {
  step: InternalAgentPlanStep;
  index: number;
  count: number;
  labels: Required<AgentPlanLabels>;
  model: AgentPlanModel;
  reduced: boolean;
  hintId: string;
  onRename: (id: string, title: string) => void;
  onRemove: (id: string, viaBackspace: boolean) => void;
  onMove: (
    id: string,
    direction: -1 | 1,
    source: "grip" | "title",
    selection?: [number, number],
  ) => void;
  onDragStart: (id: string) => void;
  onDragEnd: () => void;
  onStreamDone: (id: string) => void;
}

export function DraftStep({
  step,
  index,
  count,
  labels,
  model,
  reduced,
  hintId,
  onRename,
  onRemove,
  onMove,
  onDragStart,
  onDragEnd,
  onStreamDone,
}: DraftStepProps) {
  const controls = useDragControls();
  const [draft, setDraft] = useState(step.title);
  const initialTitle = useRef(step.title);
  const [pressed, setPressed] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    setDraft(step.title);
  }, [step.title]);

  useEffect(() => {
    if (!pressed) return;
    const release = () => setPressed(false);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, [pressed]);

  const title = step.title.trim() || labels.untitledStep;

  function commit() {
    const next = draft.trim();
    if (next !== step.title) onRename(step.id, next);
    setDraft(next);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.altKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault();
      const node = event.currentTarget;
      onMove(step.id, event.key === "ArrowUp" ? -1 : 1, "title", [
        node.selectionStart,
        node.selectionEnd,
      ]);
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      commit();
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      setDraft(initialTitle.current);
      return;
    }
    if (event.key === "Backspace" && draft.trim().length === 0) {
      event.preventDefault();
      onRemove(step.id, true);
    }
  }

  function handleGripPointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return;
    setPressed(true);
    controls.start(event);
  }

  function handleGripKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    onMove(step.id, event.key === "ArrowUp" ? -1 : 1, "grip");
  }

  const lifted = pressed || dragging;

  return (
    <Reorder.Item
      as="li"
      value={step.id}
      data-plan-step={step.id}
      data-dragging={lifted || undefined}
      dragListener={false}
      dragControls={controls}
      dragMomentum={false}
      dragTransition={{ bounceStiffness: 380, bounceDamping: 39 }}
      className={cn(
        styles.draftRow,
        "data-[dragging]:relative data-[dragging]:z-10 data-[dragging]:bg-surface-muted/60",
      )}
      transition={rowSpring(reduced)}
      onDragStart={() => {
        setDragging(true);
        onDragStart(step.id);
      }}
      onDragEnd={() => {
        setDragging(false);
        setPressed(false);
        onDragEnd();
      }}
    >
      <motion.div
        className="overflow-hidden"
        variants={rowVariants(reduced)}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={rowSpring(reduced)}
      >
        <div className={styles.draftRowInner}>
          <button
            type="button"
            data-plan-grip=""
            className={styles.grip}
            aria-label={labels.moveStep(title, index, count)}
            onPointerDown={handleGripPointerDown}
            onKeyDown={handleGripKeyDown}
          >
            <GripVertical size={15} strokeWidth={1.75} aria-hidden="true" />
          </button>

          <div className={styles.runMain}>
            <span className={styles.srOnly}>{labels.state.pending}</span>
            {step.streaming ? (
              <div className={styles.streamingField}>
                <StreamingText
                  text={step.title}
                  reduced={reduced}
                  label={step.title}
                  onComplete={() => onStreamDone(step.id)}
                />
              </div>
            ) : (
              <TitleField
                value={draft}
                onChange={setDraft}
                onFocus={() => {
                  initialTitle.current = step.title;
                }}
                onBlur={commit}
                onKeyDown={handleKeyDown}
                label={labels.stepTitleLabel(index, count)}
                describedBy={hintId}
                placeholder={labels.titlePlaceholder}
              />
            )}
            {step.note ? (
              <div className={styles.note}>
                <ModelMark model={model} size={16} />
                <span className={styles.noteText}>{step.note}</span>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            data-plan-remove=""
            className={styles.remove}
            aria-label={labels.removeStep(title, index)}
            onClick={() => onRemove(step.id, false)}
          >
            <X size={15} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </motion.div>
    </Reorder.Item>
  );
}
