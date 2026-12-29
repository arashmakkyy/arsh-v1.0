import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { simulatedAnswer } from "./sample-data";
import { useAutoplay } from "./use-autoplay";
import {
  fill,
  type AiSetupWizardLabels,
  type AiSetupWizardProps,
  type WizardAnswer,
  type WizardConfig,
  type WizardGuardrail,
  type WizardModel,
  type WizardOption,
  type WizardSource,
} from "./types";

export type SourceStatus = "idle" | "connecting" | "syncing" | "synced" | "error";
export interface SourceState {
  status: SourceStatus;
  progress: number;
  error?: string;
}
export interface AnswerState {
  question: string;
  shown: string;
  citations: WizardAnswer["citations"];
  streaming: boolean;
  elapsed?: number;
}

interface Options {
  props: AiSetupWizardProps;
  sources: WizardSource[];
  models: WizardModel[];
  tones: WizardOption[];
  guardrails: WizardGuardrail[];
  suggestions: string[];
  labels: AiSetupWizardLabels;
  reduced: boolean;
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function useWizard({ props, sources, models, tones, guardrails, suggestions, labels, reduced }: Options) {
  const simulated = !props.onConnect && !props.onAsk && !props.onGoLive;
  const autoPlay = (props.autoPlay ?? simulated) && !reduced;
  const [step, setStep] = useState(0);
  const [maxStep, setMaxStep] = useState(0);
  const [sourceState, setSourceState] = useState<Record<string, SourceState>>({});
  const [modelId, setModelId] = useState(props.defaultModelId ?? models[0]?.id ?? "");
  const [tone, setTone] = useState(props.defaultTone ?? tones[0]?.value ?? "");
  const [guardrailState, setGuardrailState] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(guardrails.map((g) => [g.id, g.defaultOn ?? false])),
  );
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<AnswerState | null>(null);
  const [asking, setAsking] = useState(false);
  const [goingLive, setGoingLive] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const rootRef = useRef<HTMLElement | null>(null);
  const visibleRef = useRef(true);
  const stoppedRef = useRef(false);
  const askAbort = useRef<AbortController | null>(null);
  const connectAborts = useRef(new Map<string, AbortController>());

  const connectedIds = useMemo(
    () => sources.filter((s) => sourceState[s.id]?.status === "synced").map((s) => s.id),
    [sources, sourceState],
  );
  const config: WizardConfig = useMemo(
    () => ({ sources: connectedIds, modelId, tone, guardrails: guardrailState }),
    [connectedIds, modelId, tone, guardrailState],
  );
  const configRef = useRef(config);
  configRef.current = config;
  const firstConfig = useRef(true);
  useEffect(() => {
    if (firstConfig.current) {
      firstConfig.current = false;
      return;
    }
    props.onConfigChange?.(config);
  }, [config]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => (visibleRef.current = e?.isIntersecting ?? true));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const goTo = useCallback(
    (next: number) => {
      setStep(next);
      setMaxStep((m) => Math.max(m, Math.min(next, 2)));
      props.onStepChange?.(next);
      if (next < 3) {
        setAnnouncement(fill(labels.stepAnnouncement, { step: next + 1, label: labels.steps[next] ?? "" }));
      }
    },
    [labels],
  );

  const connect = useCallback(
    async (source: WizardSource) => {
      if (sourceState[source.id]?.status === "syncing" || sourceState[source.id]?.status === "synced") return;
      const controller = new AbortController();
      connectAborts.current.set(source.id, controller);
      setSourceState((s) => ({ ...s, [source.id]: { status: "connecting", progress: 0 } }));
      const report = (progress: number) =>
        setSourceState((s) => ({
          ...s,
          [source.id]: { status: "syncing", progress: Math.min(1, Math.max(0, progress)) },
        }));
      try {
        if (props.onConnect) {
          await props.onConnect(source, report, controller.signal);
        } else {
          const start = performance.now();
          while (!controller.signal.aborted) {
            const t = Math.min(1, (performance.now() - start) / 850);
            report(1 - (1 - t) * (1 - t));
            if (t >= 1) break;
            await wait(34);
          }
          if (controller.signal.aborted) return;
        }
        setSourceState((s) => ({ ...s, [source.id]: { status: "synced", progress: 1 } }));
        setAnnouncement(
          fill(labels.syncedAnnouncement, { name: source.name, count: source.count.toLocaleString("en-US"), unit: source.unit }) +
            (simulated ? labels.simulatedSuffix : ""),
        );
      } catch (err) {
        if (controller.signal.aborted) return;
        setSourceState((s) => ({ ...s, [source.id]: { status: "error", progress: 0, error: err instanceof Error ? err.message : "Sync failed" } }));
      }
    },
    [labels, simulated, sourceState],
  );

  const ask = useCallback(
    async (raw: string) => {
      const q = raw.trim();
      if (!q || asking) return;
      const controller = new AbortController();
      askAbort.current = controller;
      setAsking(true);
      setQuestion("");
      setAnswer({ question: q, shown: "", citations: [], streaming: true });
      const start = performance.now();
      try {
        let result: WizardAnswer;
        if (props.onAsk) {
          result = await props.onAsk(q, configRef.current, controller.signal);
        } else {
          await wait(reduced ? 0 : 320);
          result = simulatedAnswer(q, configRef.current.sources);
        }
        if (controller.signal.aborted) return;
        if (reduced) {
          setAnswer({ question: q, shown: result.text, citations: result.citations, streaming: false, elapsed: Math.max(simulated ? 0.6 : 0, (performance.now() - start) / 1000) });
        } else {
          const words = result.text.split(" ");
          let i = 0;
          while (i < words.length && !controller.signal.aborted) {
            i = Math.min(words.length, i + 3 + Math.floor(Math.random() * 4));
            setAnswer({ question: q, shown: words.slice(0, i).join(" "), citations: [], streaming: true });
            await wait(34);
          }
          if (controller.signal.aborted) return;
          setAnswer({ question: q, shown: result.text, citations: result.citations, streaming: false, elapsed: Math.max(simulated ? 0.6 : 0, (performance.now() - start) / 1000) });
        }
        setAnnouncement(fill(labels.answerAnnouncement, { count: result.citations.length }) + (simulated ? labels.simulatedSuffix : ""));
      } catch (err) {
        if (!controller.signal.aborted) {
          setAnswer({ question: q, shown: err instanceof Error ? err.message : "Something went wrong", citations: [], streaming: false });
        }
      } finally {
        setAsking(false);
      }
    },
    [asking, labels, reduced, simulated],
  );

  const stopAsk = useCallback(() => {
    askAbort.current?.abort();
    setAsking(false);
    setAnswer((a) => (a ? { ...a, streaming: false } : a));
  }, []);

  const goLive = useCallback(async () => {
    if (goingLive) return;
    setGoingLive(true);
    setLiveError(null);
    const controller = new AbortController();
    try {
      if (props.onGoLive) await props.onGoLive(configRef.current, controller.signal);
      else await wait(700);
      goTo(3);
      setAnnouncement(fill(labels.liveAnnouncement, { feature: props.featureName ?? "Ask Northwind" }) + (simulated ? " Simulated, nothing went live." : ""));
    } catch (err) {
      setLiveError(err instanceof Error ? err.message : "Could not go live");
    } finally {
      setGoingLive(false);
    }
  }, [goingLive, labels, simulated]);

  const reset = useCallback(() => {
    setSourceState({});
    setModelId(props.defaultModelId ?? models[0]?.id ?? "");
    setTone(props.defaultTone ?? tones[0]?.value ?? "");
    setGuardrailState(Object.fromEntries(guardrails.map((g) => [g.id, g.defaultOn ?? false])));
    setQuestion("");
    setAnswer(null);
    setLiveError(null);
    setMaxStep(0);
    setStep(0);
  }, []);

  const interact = useCallback(() => {
    stoppedRef.current = true;
  }, []);

  useAutoplay({
    enabled: autoPlay, visibleRef, stoppedRef, reset, sources, connect, goTo,
    tones, setTone, guardrails, setGuardrailState, suggestions, setQuestion, ask, goLive,
  });

  useEffect(
    () => () => {
      askAbort.current?.abort();
      connectAborts.current.forEach((c) => c.abort());
    },
    [],
  );

  return {
    step, maxStep, goTo, sourceState, connectedIds, config, modelId, setModelId, tone, setTone,
    guardrailState, setGuardrailState, question, setQuestion, answer, asking, ask, stopAsk,
    goingLive, liveError, goLive, connect, announcement, rootRef, interact, simulated,
    editSetup: () => { setMaxStep(2); goTo(0); },
  };
}
