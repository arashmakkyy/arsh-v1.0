import { useCallback, useEffect, useRef, useState } from "react";
import { blocksToMarkdown, parseMarkdown } from "./markdown";
import { simulateAnswer } from "./simulate";
import type {
  AnswerBlock,
  AnswerMode,
  AnswerModel,
  AnswerSource,
  AiAnswerProps,
} from "./types";

export interface Version {
  markdown: string;
  blocks: AnswerBlock[];
  sources: AnswerSource[];
  reasoning: string;
  thoughtSeconds?: number;
  tokens?: number;
  seconds?: number;
  followUps: string[];
  model: AnswerModel;
  stopped?: boolean;
  error?: string;
}

export type Phase = "empty" | "thinking" | "writing" | "done" | "stopped" | "error";

export function useAnswer(props: AiAnswerProps, defaultModel: AnswerModel) {
  const stored = props.answer !== undefined;
  const [question, setQuestion] = useState(props.question ?? "");
  const [phase, setPhase] = useState<Phase>(
    stored ? "done" : props.question === "" ? "empty" : "thinking",
  );
  const [versions, setVersions] = useState<Version[]>(() =>
    stored
      ? [
          {
            markdown: blocksToMarkdown(props.answer ?? []),
            blocks: props.answer ?? [],
            sources: props.sources ?? [],
            reasoning: props.reasoning ?? "",
            thoughtSeconds: props.usage?.thoughtSeconds,
            tokens: props.usage?.tokens,
            seconds: props.usage?.seconds,
            followUps: props.followUps ?? [],
            model: defaultModel,
          },
        ]
      : [],
  );
  const [versionIndex, setVersionIndex] = useState(0);
  const [live, setLive] = useState<Version | null>(null);
  const [model, setModel] = useState<AnswerModel>(defaultModel);
  const abortRef = useRef<AbortController | null>(null);
  const startedRef = useRef(false);
  const propsRef = useRef(props);
  propsRef.current = props;

  const run = useCallback(
    async (q: string, mode: AnswerMode, useModel: AnswerModel, previous?: string) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setQuestion(q);
      setPhase("thinking");
      const draft: Version = {
        markdown: "",
        blocks: [],
        sources: [],
        reasoning: "",
        followUps: [],
        model: useModel,
      };
      setLive({ ...draft });
      const started = performance.now();
      try {
        const respond = propsRef.current.respond ?? simulateAnswer;
        for await (const event of respond({
          question: q,
          mode,
          model: useModel,
          previous,
          signal: controller.signal,
        })) {
          if (controller.signal.aborted) return;
          if (event.type === "reasoning") draft.reasoning += event.text;
          if (event.type === "sources") draft.sources = event.sources;
          if (event.type === "thought") {
            draft.thoughtSeconds = event.seconds;
            setPhase("writing");
          }
          if (event.type === "text") {
            draft.markdown += event.text;
            setPhase("writing");
          }
          if (event.type === "done") {
            draft.tokens = event.tokens;
            draft.seconds = event.seconds;
            draft.followUps = event.followUps ?? propsRef.current.followUps ?? [];
          }
          draft.blocks = parseMarkdown(draft.markdown, true);
          setLive({ ...draft });
        }
        if (controller.signal.aborted) return;
        if (draft.thoughtSeconds === undefined)
          draft.thoughtSeconds = Math.max(1, Math.round((performance.now() - started) / 1000));
        draft.blocks = parseMarkdown(draft.markdown, false);
        setVersions(prev => {
          const next = mode === "answer" ? [draft] : [...prev, draft];
          setVersionIndex(next.length - 1);
          return next;
        });
        setLive(null);
        setPhase("done");
      } catch (err) {
        if (controller.signal.aborted) return;
        draft.error = err instanceof Error ? err.message : String(err);
        draft.blocks = parseMarkdown(draft.markdown, false);
        setVersions(prev => {
          const next = mode === "answer" ? [draft] : [...prev, draft];
          setVersionIndex(next.length - 1);
          return next;
        });
        setLive(null);
        setPhase("error");
      }
    },
    [],
  );

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    if (!stored && props.question !== "")
      void run(
        props.question ?? "How do we roll out passkeys without locking anyone out?",
        "answer",
        defaultModel,
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => abortRef.current?.abort(), []);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    setLive(prev => {
      if (prev) {
        const done = { ...prev, stopped: true, blocks: parseMarkdown(prev.markdown, false) };
        setVersions(old => {
          const next = old.length && phase !== "thinking" ? [...old, done] : [done];
          setVersionIndex(next.length - 1);
          return next;
        });
      }
      return null;
    });
    setPhase("stopped");
  }, [phase]);

  const ask = useCallback(
    (q: string) => {
      propsRef.current.onFollowUp?.(q);
      setVersions([]);
      setVersionIndex(0);
      void run(q, "answer", model);
    },
    [model, run],
  );

  const regenerate = useCallback(
    (mode: Exclude<AnswerMode, "answer">, useModel?: AnswerModel) => {
      const nextModel = useModel ?? model;
      setModel(nextModel);
      const previous = versions[versionIndex]?.markdown;
      void run(question, mode, nextModel, previous);
    },
    [model, question, run, versionIndex, versions],
  );

  const newThread = useCallback(() => {
    abortRef.current?.abort();
    setQuestion("");
    setVersions([]);
    setLive(null);
    setVersionIndex(0);
    setPhase("empty");
  }, []);

  const current = live ?? versions[versionIndex] ?? null;
  return {
    question,
    phase,
    current,
    versions,
    versionIndex,
    setVersionIndex,
    model,
    streaming: phase === "thinking" || phase === "writing",
    ask,
    regenerate,
    stop,
    newThread,
  };
}
