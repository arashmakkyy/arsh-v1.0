import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { replyDraftSampleMessage, replyDraftSampleSuggestions, simulateReplyDraft } from "./data";
import { DraftBox } from "./draft-box";
import { EmailHeader, QuickReplies } from "./parts";
import { DEFAULT_LABELS } from "./types";
import type {
  ReplyDraftLength, ReplyDraftMeta, ReplyDraftProps, ReplyDraftSuggestion, ReplyDraftTone,
} from "./types";
import { useReplyDraft } from "./use-reply-draft";
import { useReplyDraftTour } from "./use-tour";

export function ReplyDraft(props: ReplyDraftProps) {
  const {
    message = replyDraftSampleMessage,
    suggestions = replyDraftSampleSuggestions,
    model = { name: "Claude Sonnet 5.5" },
    autoStart = true,
    className,
  } = props;
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...props.labels }), [props.labels]);
  const reducedMotion = useReducedMotion() ?? false;
  const autoPlay = props.autoPlay ?? !props.generate;
  const generate = props.generate ?? simulateReplyDraft;

  const [internalTone, setInternalTone] = useState<ReplyDraftTone>(props.defaultTone ?? "friendly");
  const [internalLength, setInternalLength] = useState<ReplyDraftLength>(props.defaultLength ?? "medium");
  const tone = props.tone ?? internalTone;
  const length = props.length ?? internalLength;
  const [suggestionId, setSuggestionId] = useState<string | undefined>(
    props.defaultSuggestion ?? suggestions[0]?.id,
  );
  const suggestion = suggestions.find((item) => item.id === suggestionId) ?? suggestions[0];
  const [announcement, setAnnouncement] = useState("");
  const [measuredHeight, setMeasuredHeight] = useState<number | undefined>(undefined);

  const articleRef = useRef<HTMLElement>(null);
  const bodyInnerRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);
  const tourStoppedRef = useRef(false);
  const inViewRef = useRef(false);
  const appliedRef = useRef({ tone, length });
  const stateRef = useRef({ tone, length, suggestion });
  stateRef.current = { tone, length, suggestion };
  const propsRef = useRef(props);
  propsRef.current = props;

  const announce = useCallback(
    (kind: "drafting" | "ready" | "failed", meta: ReplyDraftMeta, error?: string) => {
      setAnnouncement(
        kind === "drafting"
          ? labels.announceDrafting.replace("{model}", model.name)
          : kind === "ready"
            ? labels.announceReady.replace("{tone}", meta.tone).replace("{length}", meta.length)
            : labels.announceFailed.replace("{error}", error ?? ""),
      );
    },
    [labels, model.name],
  );

  const draft = useReplyDraft({ message, generate, onDraft: props.onDraft, reducedMotion, announce });
  const { phase, run } = draft;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const startDraft = useCallback(
    (status: "reading" | "writing" | "drafting", next?: Partial<typeof stateRef.current>) => {
      const current = { ...stateRef.current, ...next };
      appliedRef.current = { tone: current.tone, length: current.length };
      startedRef.current = true;
      void run(
        { mode: "draft", status, ...current, holdHeight: status === "drafting" },
        bodyInnerRef.current?.offsetHeight,
      );
    },
    [run],
  );

  const rewrite = useCallback(
    (next: Partial<typeof stateRef.current>) => {
      const current = { ...stateRef.current, ...next };
      appliedRef.current = { tone: current.tone, length: current.length };
      void run({ mode: "rewrite", status: "rewriting", ...current });
    },
    [run],
  );

  const selectSuggestion = useCallback(
    (next: ReplyDraftSuggestion) => {
      setSuggestionId(next.id);
      propsRef.current.onSuggestionSelect?.(next);
      startDraft("writing", { suggestion: next });
    },
    [startDraft],
  );

  const applyChange = useCallback(
    (next: Partial<typeof stateRef.current>) => {
      if (!startedRef.current) {
        appliedRef.current = { ...appliedRef.current, ...next };
      } else if (phaseRef.current === "writing" || phaseRef.current === "reading") {
        startDraft("writing", next);
      } else {
        rewrite(next);
      }
    },
    [rewrite, startDraft],
  );

  const changeTone = useCallback(
    (next: ReplyDraftTone) => {
      if (next === stateRef.current.tone && startedRef.current) return;
      setInternalTone(next);
      propsRef.current.onToneChange?.(next);
      applyChange({ tone: next });
    },
    [applyChange],
  );

  const changeLength = useCallback(
    (next: ReplyDraftLength) => {
      if (next === stateRef.current.length && startedRef.current) return;
      setInternalLength(next);
      propsRef.current.onLengthChange?.(next);
      applyChange({ length: next });
    },
    [applyChange],
  );

  const insert = useCallback(async () => {
    if (phaseRef.current !== "ready") return;
    const meta: ReplyDraftMeta = {
      tone: stateRef.current.tone,
      length: stateRef.current.length,
      suggestion: stateRef.current.suggestion,
    };
    draft.setPhase("inserting");
    try {
      await propsRef.current.onInsert?.(draft.currentDraft(), meta);
      draft.setPhase("inserted");
      setAnnouncement(
        propsRef.current.onInsert ? labels.announceInserted : labels.announceInsertedSimulated,
      );
    } catch {
      draft.setPhase("ready");
    }
  }, [draft, labels]);

  // Controlled tone/length changes from the parent rewrite the draft.
  useEffect(() => {
    if (!startedRef.current) {
      appliedRef.current = { tone, length };
      return;
    }
    if (appliedRef.current.tone !== tone) changeTone(tone);
    else if (appliedRef.current.length !== length) changeLength(length);
  }, [tone, length, changeTone, changeLength]);

  // Measure the draft body so the box can spring to its height.
  useEffect(() => {
    const element = bodyInnerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setMeasuredHeight(element.offsetHeight));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Auto-start (and track visibility for the tour) once in view.
  useEffect(() => {
    const element = articleRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries[0]?.isIntersecting ?? false;
        if (inViewRef.current && autoStart && !startedRef.current) startDraft("reading");
      },
      { threshold: 0.2 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [autoStart, startDraft]);

  useReplyDraftTour({
    autoPlay, phase, suggestions, stoppedRef: tourStoppedRef, inViewRef, phaseRef,
    changeTone, changeLength, selectSuggestion, insert,
    restart: () => {
      const first = suggestions[0];
      setInternalTone("friendly");
      setInternalLength("medium");
      if (first) setSuggestionId(first.id);
      startDraft("drafting", { tone: "friendly", length: "medium", suggestion: first });
    },
  });

  return (
    <div className={`@container w-full max-w-[600px] ${className ?? ""}`}>
      <article
        ref={articleRef}
        aria-label={labels.replyTo.replace("{name}", message.from.name)}
        onPointerDownCapture={() => {
          tourStoppedRef.current = true;
        }}
        onKeyDownCapture={(event) => {
          tourStoppedRef.current = true;
          if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
            event.preventDefault();
            void insert();
          }
        }}
        className="flex flex-col gap-3 rounded-[20px] border border-border bg-surface p-6 text-[13px] tracking-[-0.065px] @max-[479px]:p-4"
      >
        <EmailHeader message={message} labels={labels} />
        <section
          aria-label={labels.replyRegion}
          className="mt-2 flex flex-col gap-3 border-t border-border-subtle pt-6 @max-[479px]:mt-0 @max-[479px]:pt-4"
        >
          <QuickReplies
            suggestions={suggestions}
            selectedId={suggestion?.id}
            label={labels.quickReplies}
            onSelect={selectSuggestion}
          />
          <DraftBox
            model={model} labels={labels} phase={phase} status={draft.status}
            chunks={draft.chunks} text={draft.text} swapKey={draft.swapKey}
            fadingOut={draft.fadingOut} heldHeight={draft.heldHeight}
            measuredHeight={measuredHeight} tone={tone} length={length}
            reducedMotion={reducedMotion} bodyInnerRef={bodyInnerRef}
            onToneChange={changeTone}
            onLengthChange={changeLength}
            onRegenerate={() => startDraft("drafting")}
            onInsert={() => void insert()}
            onStart={() => startDraft("reading")}
            onEdit={draft.noteEdit}
          />
        </section>
        <p role="status" aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </article>
    </div>
  );
}
