"use client";

import { useCallback, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion, type MotionStyle } from "motion/react";
import { cn } from "./cn";
import { styles } from "./agent-status.classes";
import { InlineActions, inlineActionMode } from "./agent-status-inline-actions";
import { HiddenMeasure } from "./agent-status-measure";
import { AgentStatusPanel, type PanelContentProps } from "./agent-status-panel";
import { PillButton } from "./agent-status-pill";
import { pillAriaLabel, resolveLabels, statusDisplay, toMs } from "./labels";
import {
  useExpandedState,
  useOpenConfirm,
  useSettledStatus,
} from "./use-agent-status-state";
import { useFocusGuard } from "./use-focus-guard";
import { useLiveAnnouncement } from "./use-live-announcement";
import { useRunClock } from "./use-run-clock";
import { useShellSize } from "./use-shell-size";
import type { AgentStatusProps, AgentStatusState } from "./types";

const subscribeHydration = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function AgentStatusView(props: AgentStatusProps & { status: AgentStatusState }) {
  const {
    status,
    activity,
    steps = [],
    startedAt,
    endedAt,
    agent,
    onPause,
    onResume,
    onStop,
    onApprove,
    onDeny,
    onRetry,
    onOpenRun,
    settleAfter = 4000,
    align = "center",
    expanded: expandedProp,
    defaultExpanded = false,
    onExpandedChange,
    maxSteps = 5,
    notice,
    className,
  } = props;

  const labels = useMemo(() => resolveLabels(props.labels), [props.labels]);
  const agentName = agent?.name ?? labels.defaultAgentName;
  const mark = agent?.mark;
  const prefersReduced = useReducedMotion() ?? false;
  const hydrated = useSyncExternalStore(subscribeHydration, clientSnapshot, serverSnapshot);
  const reduced = Boolean(hydrated && prefersReduced);
  const panelId = useId();

  const { expanded, setExpanded } = useExpandedState({
    expanded: expandedProp,
    defaultExpanded,
    onExpandedChange,
  });
  const effectiveStatus = useSettledStatus(status, startedAt, endedAt, settleAfter);
  const { elapsedMs, since } = useRunClock({ status, startedAt, endedAt });
  const [bodyHeight, setBodyHeight] = useState(0);
  const [panelMin, setPanelMin] = useState(384);

  const rootRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const collapsedRef = useRef<HTMLDivElement>(null);
  const expandedRef = useRef<HTMLDivElement>(null);
  const shell = useShellSize({
    rootRef,
    surfaceRef,
    collapsedRef,
    expandedRef,
    expanded,
    reduced,
    panelMin,
    bodyHeight,
  });
  const { focusPill, onKeyDown, onBlur } = useFocusGuard({
    surfaceRef,
    pillRef,
    expanded,
    setExpanded,
  });
  const openRun = useOpenConfirm(onOpenRun);
  const live = useLiveAnnouncement({
    agentName,
    status: effectiveStatus,
    activity,
    elapsedMs,
    notice,
    labels,
  });

  const view = statusDisplay(effectiveStatus, activity, elapsedMs, labels);
  const timerText = elapsedMs !== undefined ? labels.formatClock(elapsedMs) : undefined;
  const canApprove = Boolean(onApprove);
  const canDeny = Boolean(onDeny);
  const canRetry = Boolean(onRetry);
  const inlineMode = inlineActionMode({
    status: effectiveStatus,
    canApprove,
    canDeny,
    canRetry,
  });
  const hasLiveTimer =
    toMs(startedAt) !== undefined &&
    (effectiveStatus === "working" ||
      effectiveStatus === "paused" ||
      effectiveStatus === "needs-input");
  const collapsedTimerVisible = hasLiveTimer && !(shell.compact && inlineMode !== null);
  const timerVisible = expanded ? hasLiveTimer : collapsedTimerVisible;
  const pillLabel = pillAriaLabel({
    agentName,
    status: effectiveStatus,
    activity,
    elapsedMs,
    timerVisible,
    labels,
  });
  const handleToggle = useCallback(() => {
    if (!expanded) setPanelMin(Math.max(384, shell.collapsedWidth));
    setExpanded(!expanded);
  }, [expanded, setExpanded, shell.collapsedWidth]);
  const handleBodyHeight = useCallback((height: number) => setBodyHeight(height), []);

  const panelProps: PanelContentProps = {
    status: effectiveStatus,
    steps,
    maxSteps,
    progress: activity?.progress,
    since,
    agentName,
    labels,
    reduced,
    compact: shell.compact,
    onPause,
    onResume,
    onStop,
    onApprove,
    onDeny,
    onRetry,
    onOpenRun,
    openConfirmed: openRun.confirmed,
    onOpenRunClick: openRun.trigger,
    onLeave: focusPill,
  };
  const inlineProps = {
    status: effectiveStatus,
    canApprove,
    canDeny,
    canRetry,
    onApprove,
    onDeny,
    onRetry,
  };
  const surfaceStyle = {
    width: shell.surfaceWidth,
    height: shell.height,
    "--panel-w": `${shell.expandedWidth - 2}px`,
  } as MotionStyle;

  return (
    <motion.div
      ref={rootRef}
      className={cn(styles.root, className)}
      data-align={align}
      data-status={effectiveStatus}
      data-reduced={reduced ? "true" : undefined}
      style={{ width: shell.width }}
    >
      <HiddenMeasure
        collapsedRef={collapsedRef}
        expandedRef={expandedRef}
        view={view}
        labels={labels}
        timerText={timerText}
        showCollapsedTimer={collapsedTimerVisible}
        showExpandedTimer={hasLiveTimer}
        reduced={reduced}
        compact={shell.compact}
        inline={inlineMode ? inlineProps : null}
      />

      <motion.div
        ref={surfaceRef}
        className={styles.surface}
        data-expanded={expanded}
        data-state={effectiveStatus}
        style={surfaceStyle}
        onKeyDown={onKeyDown}
        onBlur={onBlur}
      >
        <div className={styles.row}>
          <PillButton
            pillRef={pillRef}
            panelId={panelId}
            pillLabel={pillLabel}
            status={effectiveStatus}
            mark={mark}
            view={view}
            labels={labels}
            timerText={timerText}
            timerVisible={timerVisible}
            reduced={reduced}
            expanded={expanded}
            hasActions={!expanded && inlineMode !== null}
            onToggle={handleToggle}
          />
          <AnimatePresence initial={false}>
            {!expanded && inlineMode ? (
              <InlineActions
                key={`${inlineMode}:${shell.compact}`}
                {...inlineProps}
                labels={labels}
                compact={shell.compact}
                reduced={reduced}
                onLeave={focusPill}
              />
            ) : null}
          </AnimatePresence>
        </div>

        <AnimatePresence initial={false}>
          {expanded ? (
            <AgentStatusPanel
              key="body"
              panelId={panelId}
              onHeightChange={handleBodyHeight}
              {...panelProps}
            />
          ) : null}
        </AnimatePresence>
      </motion.div>

      <span className={styles.srOnly} role="status">
        {live.text}
      </span>
    </motion.div>
  );
}
