"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { MotionConfig } from "motion/react";
import { cn } from "./cn";
import { CommandView, type CommandViewKey } from "./command-view";
import { DEFAULT_MODEL, DEFAULT_QUESTIONS, buildDefaultItems } from "./defaults";
import { Footer } from "./footer";
import { Header } from "./header";
import { mergeLabels } from "./labels";
import { OptionList } from "./option-list";
import { RowContent } from "./row-content";
import { flattenRows, optionDomId, type CommandRow } from "./rows";
import { searchItems } from "./search";
import type { AiCommandMode, AiCommandProps } from "./types";
import { useAiCommand } from "./use-ai-command";
import { useCommandKeys } from "./use-command-keys";
import { usePlayback } from "./use-playback";
import { useReducedMotion } from "./use-reduced-motion";
import { buildListKey, buildRowGroups } from "./view-rows";

/**
 * A Cmd+K command palette with an AI mode. Search pages and actions, or press Tab to ask a question:
 * the answer streams in place with numbered sources and runnable next steps.
 */
export function AiCommand({
  items,
  onSelect,
  onAsk,
  onAction,
  onSourceSelect,
  suggestedQuestions,
  model: modelProp,
  defaultMode = "search",
  defaultQuery = "",
  onModeChange,
  onClose,
  placeholder,
  thinkingLabel,
  autoPlay,
  hotkey = false,
  height = 392,
  elevated = false,
  className,
  style,
  "aria-label": ariaLabel = "Command palette",
  labels: labelOverrides,
}: AiCommandProps) {
  const baseId = useId();
  const inputId = `${baseId}-input`;
  const listId = `${baseId}-listbox`;
  const optionPrefix = `${baseId}-opt`;
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const reduced = Boolean(useReducedMotion());
  const labels = useMemo(() => mergeLabels(labelOverrides), [labelOverrides]);
  const resolvedItems = useMemo(() => items ?? buildDefaultItems(labels), [items, labels]);
  const resolvedQuestions = suggestedQuestions ?? DEFAULT_QUESTIONS;
  const model = modelProp ?? DEFAULT_MODEL;
  const thinking = thinkingLabel ?? labels.thinking;
  const controller = useAiCommand({
    onAsk, onAction, onSourceSelect, onModeChange, defaultMode, defaultQuery, labels, reduced, inputRef,
  });
  const { mode, query, ask, actionStates, live, activeSourceId } = controller;
  const trimmed = query.trim();
  const isAsk = mode === "ask";
  const showAnswer = isAsk && ask.phase !== "idle";
  const viewKey: CommandViewKey = showAnswer ? "answer" : isAsk ? "prompt" : "search";
  const searchMatches = useMemo(() => searchItems(resolvedItems, trimmed), [resolvedItems, trimmed]);
  const rowGroups = useMemo(
    () =>
      buildRowGroups({
        isAsk,
        showAnswer,
        ask,
        trimmed,
        matches: searchMatches,
        items: resolvedItems,
        questions: resolvedQuestions,
        actionStates,
        labels,
      }),
    [actionStates, ask.actions, ask.phase, isAsk, labels, resolvedItems, resolvedQuestions, searchMatches, showAnswer, trimmed],
  );
  const rows = useMemo(() => flattenRows(rowGroups), [rowGroups]);
  const hasList = rows.length > 0;
  const listKey = useMemo(
    () => buildListKey({ showAnswer, isAsk, trimmed, phase: ask.phase }, rows),
    [ask.phase, isAsk, rows, showAnswer, trimmed],
  );
  useEffect(() => {
    setActiveKey(rows[0]?.key ?? null);
  }, [listKey]);
  const setQuery = controller.setQuery;
  const clearQuery = useCallback(() => setQuery(""), [setQuery]);
  const chooseRow = useCallback(
    (row: CommandRow) => {
      if (row.kind === "item" && row.item) {
        row.item.onSelect?.();
        onSelect?.(row.item);
        setQuery("");
        inputRef.current?.focus({ preventScroll: true });
      } else if (row.kind === "ask") {
        const question = row.question ?? trimmed;
        if (!question) return;
        if (!isAsk) controller.enterAsk(question);
        controller.askQuestion(question);
      } else if (row.kind === "question") {
        const question = row.question ?? row.label;
        setQuery(question);
        controller.askQuestion(question);
      } else if (row.kind === "action" && row.action) {
        controller.runAction(row.action);
      } else if (row.kind === "retry") {
        controller.retryAnswer();
      }
    },
    [controller, isAsk, onSelect, setQuery, trimmed],
  );
  const handleKeyDown = useCommandKeys({
    rows,
    activeKey,
    setActiveKey,
    isAsk,
    query,
    onChoose: chooseRow,
    onEnterAsk: controller.enterAsk,
    onBackToSearch: controller.backToSearch,
    onClearQuery: clearQuery,
    onClose,
  });
  const selectMode = useCallback(
    (next: AiCommandMode) => {
      if (next === mode) return;
      if (next === "ask") controller.enterAsk();
      else controller.backToSearch();
    },
    [controller, mode],
  );
  const { stop: stopWalkthrough } = usePlayback({
    controller, questions: resolvedQuestions, items, onAsk, autoPlay, reduced, hotkey, rootRef, inputRef, setActiveKey,
  });
  const optionList = hasList ? (
    <OptionList
      idPrefix={optionPrefix}
      listId={listId}
      label={showAnswer ? labels.nextSteps : isAsk ? labels.questionsLabel : labels.resultsLabel}
      groups={rowGroups}
      activeKey={activeKey}
      listKey={listKey}
      reduced={reduced}
      onActivate={setActiveKey}
      onChoose={chooseRow}
      renderRow={(row, active) => (
        <RowContent
          row={row}
          active={active}
          action={row.action ? actionStates[row.action.id] : undefined}
          labels={labels}
        />
      )}
    />
  ) : null;
  const resolvedPlaceholder = isAsk
    ? placeholder?.ask ?? labels.askPlaceholder
    : placeholder?.search ?? labels.searchPlaceholder;
  const emptyText = isAsk ? labels.askPlaceholder : labels.searchPlaceholder;
  const activeId = hasList && activeKey ? `${optionPrefix}-${optionDomId(activeKey)}` : undefined;
  const rootStyle = useMemo(() => ({ ...style, "--aic-height": `${height}px` }) as CSSProperties, [height, style]);
  const announceCopy = useCallback(() => controller.announce(labels.copyAnnouncement), [controller.announce, labels.copyAnnouncement]);
  return (
    <MotionConfig reducedMotion="never">
      <div
        ref={rootRef}
        role="search"
        aria-label={ariaLabel}
        data-mode={mode}
        style={rootStyle}
        onPointerDownCapture={stopWalkthrough}
        onKeyDownCapture={stopWalkthrough}
        className={cn(
          "arsh-ai-command relative flex w-full max-w-[680px] min-w-0 flex-col overflow-hidden rounded-surface border border-border bg-surface font-sans text-[13px] leading-[1.4] tracking-[-0.01em] text-foreground [-webkit-tap-highlight-color:transparent] [container-type:inline-size]",
          elevated && "shadow-floating",
          className,
        )}
      >
        <Header
          mode={mode}
          query={query}
          inputRef={inputRef}
          inputId={inputId}
          listId={listId}
          controlsList={hasList}
          activeId={activeId}
          placeholder={resolvedPlaceholder}
          labels={labels}
          onQueryChange={setQuery}
          onKeyDown={handleKeyDown}
          onModeSelect={selectMode}
        />
        <CommandView
          viewKey={viewKey}
          reduced={reduced}
          emptyText={emptyText}
          ask={ask}
          model={model}
          labels={labels}
          thinkingLabel={thinking}
          activeSourceId={activeSourceId}
          onHighlightSource={controller.setActiveSourceId}
          onSelectSource={controller.selectSource}
          onCopy={announceCopy}
          options={optionList}
        />
        <Footer viewKey={viewKey} labels={labels} model={model} />
        <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          <span key={live.seq}>{live.text}</span>
        </p>
      </div>
    </MotionConfig>
  );
}

export default AiCommand;
