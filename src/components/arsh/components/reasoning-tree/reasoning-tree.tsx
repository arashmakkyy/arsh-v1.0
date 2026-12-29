"use client";

import * as Tooltip from "@radix-ui/react-tooltip";
import { Check, Pause } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, type CSSProperties } from "react";
import { ClaudeLogo } from "../../lib/brand-icons";
import { Controls } from "./controls";
import { SAMPLE_QUESTION, SAMPLE_QUESTION_DETAIL, SAMPLE_THOUGHTS } from "./data";
import { Stage } from "./stage";
import { DEFAULT_LABELS, type ReasoningTreeProps } from "./types";
import { useReasoningTree } from "./use-reasoning-tree";

export function ReasoningTree(props: ReasoningTreeProps) {
  const {
    question = SAMPLE_QUESTION,
    questionDetail,
    thoughts = SAMPLE_THOUGHTS,
    controls = true,
    model,
    title = "Tree of thoughts",
    accent = "var(--series-1)",
    labels: labelOverrides,
    className,
    style,
  } = props;
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...labelOverrides }), [labelOverrides]);
  const detail =
    questionDetail ?? (question === SAMPLE_QUESTION ? SAMPLE_QUESTION_DETAIL : question);
  const state = useReasoningTree({ ...props, thoughts }, labels);
  const {
    result,
    potentialRows,
    reduced,
    step,
    playing,
    announcement,
    focusId,
    setFocusId,
    width,
    rtl,
    narrow,
    finished,
    status,
    beamWidth,
    rootRef,
    nodeRefs,
  } = state;
  const resolvedModel = model === undefined ? { name: "Claude Opus 5.5" } : model;
  const rootStyle = {
    "--rt-accent": accent,
    "--rt-accent-strong":
      "light-dark(var(--rt-accent), oklch(from var(--rt-accent) max(l, min(l + 0.18, 0.72)) c h))",
    ...style,
  } as CSSProperties;

  return (
    <Tooltip.Provider delayDuration={250}>
      <div ref={rootRef} className={className} style={rootStyle}>
        <div
          className={
            narrow
              ? "bg-transparent"
              : "overflow-hidden rounded-[24px] border border-border bg-surface"
          }
        >
          <div className={`flex items-center gap-2 ${narrow ? "px-4 pt-4" : "px-5 pt-[18px]"}`}>
            {resolvedModel ? (
              <>
                {resolvedModel.mark ?? <ClaudeLogo size={16} />}
                <span className="text-[13px] leading-[18.85px] font-medium text-foreground">
                  <bdi>{resolvedModel.name}</bdi>
                </span>
              </>
            ) : null}
            {!narrow ? (
              <span className="text-[13px] leading-[18.85px] text-muted">
                <bdi>{title}</bdi>
              </span>
            ) : null}
            <span className="ms-auto flex items-center gap-1.5 text-[13px] leading-[18.85px] text-secondary">
              {finished ? (
                <Check aria-hidden="true" className="size-3.5 text-[var(--success)]" />
              ) : !playing && step > 0 ? (
                <Pause aria-hidden="true" className="size-3.5" />
              ) : null}
              {playing && !finished && !reduced ? (
                <motion.span
                  animate={{ opacity: [0.6, 1, 0.6] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                >
                  <bdi>{status}</bdi>
                </motion.span>
              ) : (
                <bdi>{status}</bdi>
              )}
            </span>
          </div>
          <div className={narrow ? "px-4 pt-4" : "px-5 pt-5"}>
            <Stage
              result={result}
              step={step}
              narrow={narrow}
              width={width}
              rtl={rtl}
              reduced={reduced}
              question={question}
              questionDetail={detail}
              labels={labels}
              focusId={focusId}
              potentialRows={potentialRows}
              onFocus={setFocusId}
              onKeyDown={state.handleKeyDown}
              registerRef={(id, el) => {
                if (el) nodeRefs.current.set(id, el);
                else nodeRefs.current.delete(id);
              }}
            />
          </div>
          {controls ? (
            <Controls
              labels={labels}
              playing={playing}
              finished={finished}
              beamWidth={beamWidth}
              narrow={narrow}
              onPlayPause={state.handlePlayPause}
              onStep={state.handleStep}
              onRestart={() => state.restart(true)}
              onBeamWidth={state.handleBeamWidth}
            />
          ) : null}
        </div>
        <span aria-live="polite" className="sr-only">
          {announcement}
        </span>
      </div>
    </Tooltip.Provider>
  );
}
