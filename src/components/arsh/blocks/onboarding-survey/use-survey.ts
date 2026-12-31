import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useReducedMotion } from "motion/react";
import { onboardingSurveySampleQuestions, sampleSetupSteps } from "./defaults";
import type { OnboardingSurveyProps } from "./types";

export function useOnboardingSurvey(props: OnboardingSurveyProps) {
  const {
    questions = onboardingSurveySampleQuestions,
    defaultAnswers,
    setupSteps,
    personalize,
    onAnswer,
    onComplete,
    doneTitle = "You're all set",
    doneDescription = "Your workspace is ready. Change any answer below.",
    finishLabel = "Open workspace",
    className,
  } = props;
  const isSample = !props.questions;
  const autoPlay = props.autoPlay ?? isSample;
  const reduced = useReducedMotion();
  const total = questions.length;
  const [step, setStep] = useState(0); // total = setup, total + 1 = done
  const [answers, setAnswers] = useState<Record<string, string>>(defaultAnswers ?? {});
  const [setupDone, setSetupDone] = useState(0);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [finishing, setFinishing] = useState(false);
  const [pressed, setPressed] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const [playing, setPlaying] = useState(autoPlay);
  const rootRef = useRef<HTMLElement | null>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const navigated = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  const steps = useMemo(() => {
    if (Array.isArray(setupSteps)) return setupSteps;
    if (setupSteps) return setupSteps(answers);
    if (isSample) return sampleSetupSteps(answers);
    return ["Creating your views", "Adding your seats", "Applying your preferences"];
  }, [setupSteps, isSample, answers]);

  const phase = step < total ? "question" : step === total ? "setup" : "done";
  const question = questions[Math.min(step, total - 1)]!;
  const picked = answers[question.id];
  const progress =
    phase === "done" ? 1 : phase === "setup" ? (total + setupDone / Math.max(steps.length, 1)) / (total + 1) : (step + 1) / (total + 1);

  const pick = useCallback(
    (value: string) => {
      const q = questions[Math.min(step, total - 1)]!;
      const next = { ...answers, [q.id]: value };
      setAnswers(next);
      onAnswer?.(q.id, value, next);
      const label = q.options.find((o) => o.value === value)?.label;
      if (label) setAnnounce(`${label} selected`);
    },
    [answers, onAnswer, questions, step, total],
  );

  const goSetup = useCallback(() => {
    navigated.current = true;
    setSetupDone(0);
    setSetupError(null);
    setStep(total);
    setAnnounce("Personalizing your workspace");
  }, [total]);

  const advance = useCallback(() => {
    if (phase !== "question" || !picked) return;
    navigated.current = true;
    if (step < total - 1) {
      setStep(step + 1);
      const next = questions[step + 1]!;
      setAnnounce(`Question ${step + 2} of ${total}: ${next.title}`);
    } else goSetup();
  }, [phase, picked, step, total, questions, goSetup]);

  const skip = () => {
    const next = { ...answers };
    delete next[question.id];
    setAnswers(next);
    onAnswer?.(question.id, undefined, next);
    navigated.current = true;
    if (step < total - 1) setStep(step + 1);
    else goSetup();
  };

  const back = () => {
    abortRef.current?.abort();
    navigated.current = true;
    setStep(Math.max(0, step - 1));
  };

  const restart = () => {
    abortRef.current?.abort();
    navigated.current = true;
    setAnswers(defaultAnswers ?? {});
    setSetupDone(0);
    setSetupError(null);
    setStep(0);
  };

  // Personalization checklist: tick through, last step waits for personalize().
  useEffect(() => {
    if (phase !== "setup" || setupError) return;
    if (setupDone >= steps.length) {
      const t = setTimeout(() => {
        setStep(total + 1);
        setAnnounce(isSample && !onComplete ? `${doneTitle}. Simulated, nothing was saved.` : doneTitle);
      }, 350);
      return () => clearTimeout(t);
    }
    let cancelled = false;
    const isLast = setupDone === steps.length - 1;
    const tick = () => !cancelled && setSetupDone((d) => d + 1);
    if (isLast && personalize) {
      const controller = new AbortController();
      abortRef.current = controller;
      const started = Date.now();
      personalize(answers, controller.signal).then(
        () => setTimeout(tick, Math.max(0, 800 - (Date.now() - started))),
        (error: unknown) => {
          if (!cancelled && !controller.signal.aborted)
            setSetupError(error instanceof Error ? error.message : "Setup failed. Try again.");
        },
      );
      return () => {
        cancelled = true;
      };
    }
    const t = setTimeout(tick, 850);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [phase, setupDone, steps.length, setupError, personalize, answers, total, doneTitle, isSample, onComplete]);

  // Sample autoplay loop; stops for good on first interaction.
  useEffect(() => {
    if (!playing || reduced || !autoPlay) return;
    let timer: ReturnType<typeof setTimeout>;
    let visible = true;
    const observer = new IntersectionObserver(([entry]) => (visible = entry?.isIntersecting ?? true));
    if (rootRef.current) observer.observe(rootRef.current);
    const act = () => {
      if (!visible) {
        timer = setTimeout(act, 600);
        return;
      }
      if (phase === "question" && !picked) pick(question.options[step % question.options.length]!.value);
      else if (phase === "question") advance();
      else if (phase === "done") restart();
      timer = setTimeout(act, phase === "done" ? 2600 : 1500);
    };
    timer = setTimeout(act, 1500);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, reduced, autoPlay, phase, picked, step]);

  useEffect(() => {
    if (navigated.current && phase === "question") {
      const index = Math.max(0, question.options.findIndex((o) => o.value === picked));
      optionRefs.current[index]?.focus({ preventScroll: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const stopPlaying = () => playing && setPlaying(false);

  const onKeyDown = (event: KeyboardEvent | globalThis.KeyboardEvent) => {
    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
    stopPlaying();
    if (phase !== "question") return;
    if (/^[1-9]$/.test(event.key)) {
      const option = question.options[Number(event.key) - 1];
      if (option) {
        setPressed(event.key);
        setTimeout(() => setPressed(null), 150);
        pick(option.value);
        optionRefs.current[Number(event.key) - 1]?.focus({ preventScroll: true });
      }
    } else if (event.key === "Enter" && picked) {
      event.preventDefault();
      setPressed("enter");
      setTimeout(() => setPressed(null), 150);
      advance();
    } else if (event.key.startsWith("Arrow")) {
      event.preventDefault();
      const current = Math.max(0, question.options.findIndex((o) => o.value === picked));
      const delta = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
      const next = (current + delta + question.options.length) % question.options.length;
      pick(question.options[next]!.value);
      optionRefs.current[next]?.focus({ preventScroll: true });
    }
  };

  useEffect(() => {
    const handler = (event: globalThis.KeyboardEvent) => onKeyDown(event);
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  });

  const finish = async () => {
    if (finishing) return;
    setFinishing(true);
    try {
      await onComplete?.(answers);
    } finally {
      setFinishing(false);
    }
  };

  return {
    questions, total, step, setStep, answers, setupDone, setSetupDone, setupError, setSetupError,
    finishing, pressed, announce, phase, question, picked, progress, steps, reduced,
    rootRef, optionRefs, navigated, pick, advance, skip, back, restart, stopPlaying, onKeyDown, finish,
    doneTitle, doneDescription, finishLabel, className,
  };
}
