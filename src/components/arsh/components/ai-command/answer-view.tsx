"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { TextShimmer } from "../text-shimmer";
import { AnswerText } from "./answer-text";
import { CopyButton } from "./copy-button";
import { ClaudeMark } from "./marks";
import { SourceChips } from "./source-chips";
import type { AiCommandLabels, AiCommandModel, AiCommandSource } from "./types";
import type { AskState } from "./use-answer";

export interface AnswerViewProps {
  ask: AskState;
  model: AiCommandModel;
  labels: AiCommandLabels;
  thinkingLabel: string;
  reduced: boolean;
  activeSourceId: string | null;
  onHighlightSource: (id: string | null) => void;
  onSelectSource: (source: AiCommandSource) => void;
  onCopy: () => void;
  options?: ReactNode;
}

function statusText(ask: AskState, labels: AiCommandLabels, thinkingLabel: string): string {
  const count = ask.sources.length;
  if (ask.phase === "thinking") return thinkingLabel;
  if (ask.phase === "writing") return count > 0 ? labels.reading(count) : labels.writing;
  if (ask.phase === "done") return count > 0 ? labels.answeredFrom(count) : labels.answeredStatus;
  return labels.errorTitle;
}

/** The answer surface: status, sources, streamed text, copy control, and suggested actions. */
export function AnswerView({
  ask,
  model,
  labels,
  thinkingLabel,
  reduced,
  activeSourceId,
  onHighlightSource,
  onSelectSource,
  onCopy,
  options,
}: AnswerViewProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const busy = ask.phase === "thinking" || ask.phase === "writing";
  const status = statusText(ask, labels, thinkingLabel);
  const hasOptions = Boolean(options);
  const elapsed = `${(ask.elapsedMs / 1000).toFixed(1)}s`;

  useEffect(() => {
    pinned.current = true;
  }, [ask.question]);

  useEffect(() => {
    const scroller = rootRef.current?.closest<HTMLElement>("[data-ai-command-scroll]");
    if (!scroller) return;
    const onScroll = () => {
      pinned.current = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= 24;
    };
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => scroller.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const scroller = rootRef.current?.closest<HTMLElement>("[data-ai-command-scroll]");
    if (scroller && pinned.current) scroller.scrollTop = scroller.scrollHeight;
  }, [ask.text, ask.sources.length, ask.phase, hasOptions]);

  return (
    <div ref={rootRef}>
      <div className="px-3">
        <div className="flex h-10 items-center text-secondary">
          <span
            aria-hidden="true"
            className={ask.phase === "error" ? "me-3 grid size-4 shrink-0 place-items-center text-danger" : "me-3 grid size-4 shrink-0 place-items-center"}
          >
            {ask.phase === "error" ? (
              <CircleAlert className="size-4" strokeWidth={1.75} />
            ) : (
              model.mark ?? <ClaudeMark className="size-4" />
            )}
          </span>
          <span className="relative flex min-w-0 max-w-full flex-1 items-center">
            {reduced ? (
              <span className="max-w-full text-[13px] font-normal text-secondary">{status}</span>
            ) : (
              <TextShimmer active={busy} className="max-w-full text-[13px] font-normal text-secondary">
                {status}
              </TextShimmer>
            )}
          </span>
          <span className="ms-3 flex shrink-0 items-center gap-2">
            {ask.phase === "done" ? (
              <>
              <span className="text-xs leading-[1.4] tabular-nums text-muted">{elapsed}</span>
              <CopyButton text={ask.text} labels={labels} onCopied={onCopy} />
              </>
            ) : null}
          </span>
        </div>
        {ask.sources.length > 0 ? (
          <SourceChips
            sources={ask.sources}
            activeSourceId={activeSourceId}
            labels={labels}
            onHighlightSource={onHighlightSource}
            onSelectSource={onSelectSource}
          />
        ) : null}
        {ask.text ? (
          <AnswerText
            text={ask.text}
            chunks={ask.chunks}
            streaming={ask.phase === "writing"}
            sources={ask.sources}
            activeSourceId={activeSourceId}
            labels={labels}
            reduced={reduced}
            onHighlightSource={onHighlightSource}
            onSelectSource={onSelectSource}
          />
        ) : null}
        {ask.phase === "error" ? (
          <p role="alert" className="ps-7 pe-2 pb-1 text-pretty text-[13px] leading-[1.6] text-secondary">
            {labels.errorBody}
          </p>
        ) : null}
      </div>
      {options ? <div className="mt-3">{options}</div> : null}
    </div>
  );
}
