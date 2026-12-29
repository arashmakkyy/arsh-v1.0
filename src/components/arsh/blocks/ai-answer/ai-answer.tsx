import { useMemo, useRef, useState } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { CircleAlert } from "lucide-react";
import { ActionBar } from "./actions";
import { AnswerBody } from "./answer-body";
import { cn } from "./cn";
import { Composer } from "./composer";
import { DEFAULT_MODELS } from "./marks";
import { RelatedRows } from "./citation";
import { SourcesRow, ThoughtRow, TopBar } from "./parts";
import { SAMPLE_QUESTIONS, SAMPLE_SCRIPTS } from "./sample-data";
import { useAnswer } from "./use-answer";
import {
  DEFAULT_LABELS,
  fill,
  type AiAnswerProps,
} from "./types";

export function AiAnswer(props: AiAnswerProps) {
  const labels = useMemo(
    () => ({ ...DEFAULT_LABELS, ...props.labels }),
    [props.labels],
  );
  const models = props.models ?? DEFAULT_MODELS;
  const defaultModel = props.model ?? models[0] ?? DEFAULT_MODELS[0]!;
  const state = useAnswer(props, defaultModel);
  const [lit, setLit] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);
  const [copied, setCopied] = useState(false);
  const [shareCopied, setShareCopied] = useState<"thread" | "version" | null>(null);
  const [status, setStatus] = useState("");
  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  const idRef = useRef(`ai-answer-${Math.random().toString(36).slice(2, 8)}`);
  const id = idRef.current;

  const current = state.current;
  const script = SAMPLE_SCRIPTS.find(s => s.question === state.question);
  const title =
    props.title ??
    (state.phase === "empty"
      ? labels.newThread
      : (script?.title ?? state.question));
  const suggestions =
    props.suggestions ?? (props.respond ? [] : SAMPLE_QUESTIONS);

  const announce = (msg: string) => setStatus(msg);
  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* clipboard unavailable */
    }
  };
  const share = async (version?: number) => {
    const link = props.onShare
      ? await props.onShare({
          question: state.question,
          answer: current?.markdown ?? "",
          version,
        })
      : `https://example.com/answers/passkeys${version !== undefined ? `?v=${version + 1}` : ""}`;
    await copyText(link);
    setShareCopied(version === undefined ? "thread" : "version");
    announce(props.onShare ? labels.linkCopied : labels.sampleLinkNote);
    setTimeout(() => setShareCopied(null), 1800);
  };

  const phaseStatus =
    state.phase === "thinking"
      ? labels.thinking
      : state.phase === "writing"
        ? labels.writing
        : state.phase === "done"
          ? labels.answerReady
          : state.phase === "stopped"
            ? labels.answerStopped
            : state.phase === "error"
              ? (current?.error ?? labels.errorNote)
              : labels.newThread;

  return (
    <Tooltip.Provider delayDuration={350}>
      <section
        aria-label={state.question || labels.emptyTitle}
        aria-busy={state.streaming}
        className={cn(
          "@container flex h-full min-h-0 w-full flex-col bg-background font-[family-name:var(--font-body)]",
          props.className,
        )}
      >
        <TopBar
          title={title}
          labels={labels}
          shareCopied={shareCopied === "thread"}
          onShare={() => void share(undefined)}
          onNewThread={() => {
            state.newThread();
            setFeedback(null);
            requestAnimationFrame(() => composerRef.current?.focus());
          }}
        />
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[736px] px-4">
            {state.phase === "empty" ? (
              <div className="pt-[18vh]">
                <h2 className="text-[15px] leading-[17px] font-medium text-foreground">
                  {labels.emptyTitle}
                </h2>
                <p className="mt-2 max-w-[520px] text-[13px] leading-[19px] text-secondary">
                  {labels.emptyBody}
                </p>
                <div className="mt-6">
                  <RelatedRows questions={suggestions} onAsk={state.ask} />
                </div>
              </div>
            ) : (
              <div className="pt-14 pb-10 max-[560px]:pt-8">
                <h2 className="text-[15px] leading-[17px] font-medium text-foreground">
                  <bdi>{state.question}</bdi>
                </h2>
                <div className="mt-2.5 flex flex-col">
                  <ThoughtRow
                    id={id}
                    labels={labels}
                    thinking={state.phase === "thinking"}
                    seconds={current?.thoughtSeconds}
                    reasoning={current?.reasoning ?? ""}
                  />
                  <SourcesRow
                    id={id}
                    labels={labels}
                    sources={current?.sources ?? []}
                    lit={lit}
                  />
                </div>
                {current && current.blocks.length > 0 && (
                  <div className="mt-3">
                    <AnswerBody
                      blocks={current.blocks}
                      sources={current.sources}
                      labels={labels}
                      lit={lit}
                      onLit={setLit}
                    />
                  </div>
                )}
                {(state.phase === "stopped" || state.phase === "error") && (
                  <p className="mt-4 flex items-center gap-2 text-[13px] text-secondary">
                    <CircleAlert size={15} className="shrink-0" />
                    {state.phase === "stopped"
                      ? labels.stoppedNote
                      : (current?.error ?? labels.errorNote)}
                    <button
                      type="button"
                      onClick={() => state.regenerate("retry")}
                      className="rounded-lg px-2 py-1 font-medium text-foreground outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50"
                    >
                      {labels.tryAgain}
                    </button>
                  </p>
                )}
                {!state.streaming && current && (
                  <>
                    <div className="mt-4">
                      <ActionBar
                        labels={labels}
                        models={models}
                        model={current.model}
                        tokens={current.tokens}
                        seconds={current.seconds}
                        versionIndex={state.versionIndex}
                        versionCount={state.versions.length}
                        feedback={feedback}
                        copied={copied}
                        shareCopied={shareCopied === "version"}
                        onCopy={() => {
                          void copyText(current.markdown);
                          setCopied(true);
                          announce(labels.copied);
                          setTimeout(() => setCopied(false), 1600);
                        }}
                        onRegenerate={(mode, m) => {
                          setFeedback(null);
                          state.regenerate(mode, m);
                        }}
                        onFeedback={(value, reason) => {
                          setFeedback(value);
                          props.onFeedback?.({
                            value,
                            reason,
                            question: state.question,
                            answer: current.markdown,
                            model: current.model,
                            version: state.versionIndex,
                          });
                          if (value) announce(labels.feedbackSent);
                        }}
                        onShare={() => void share(state.versionIndex)}
                        onVersion={index => {
                          state.setVersionIndex(index);
                          setFeedback(null);
                          announce(fill(labels.versionShown, { version: index + 1 }));
                        }}
                      />
                    </div>
                    {current.followUps.length > 0 && (
                      <div className="mt-8">
                        <h3 className="text-[13px] leading-[14px] font-medium text-foreground">
                          {labels.related}
                        </h3>
                        <div className="mt-2.5">
                          <RelatedRows questions={current.followUps} onAsk={state.ask} />
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
        <Composer
          ref={composerRef}
          labels={labels}
          empty={state.phase === "empty"}
          streaming={state.streaming}
          onAsk={state.ask}
          onStop={state.stop}
        />
        <p aria-live="polite" className="sr-only">
          {phaseStatus}
        </p>
        <p aria-live="polite" className="sr-only">
          {status}
        </p>
      </section>
    </Tooltip.Provider>
  );
}

export default AiAnswer;
