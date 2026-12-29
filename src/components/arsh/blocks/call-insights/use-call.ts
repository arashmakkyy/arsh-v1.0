import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { deriveRisk, formatClock, type CallInsightsProps, type CallMoment } from "./types";
import { SAMPLE_MOMENTS, SAMPLE_STEPS, SAMPLE_SUMMARY } from "./sample-data";

export type ClipStatus = "idle" | "loading" | "playing" | "paused" | "error";
export type SummaryPhase = "waiting" | "thinking" | "streaming" | "done";

export function useCall(props: CallInsightsProps) {
  const moments = props.moments ?? SAMPLE_MOMENTS;
  const steps = props.nextSteps ?? SAMPLE_STEPS;
  const summary = props.summary ?? SAMPLE_SUMMARY;
  const autoPlay = props.autoPlay ?? true;

  const [momentId, setMomentId] = useState(props.defaultMomentId ?? moments[0]?.id ?? "");
  const moment = moments.find((m) => m.id === momentId) ?? moments[0];
  const [status, setStatus] = useState<ClipStatus>("idle");
  const [second, setSecond] = useState(0);
  const [announce, setAnnounce] = useState("");
  const [done, setDone] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(steps.map((s) => [s.id, Boolean(s.done)])));
  const [summaryPhase, setSummaryPhase] = useState<SummaryPhase>("waiting");
  const [summaryWords, setSummaryWords] = useState(0);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);

  const rootRef = useRef<HTMLElement | null>(null);
  const progressRef = useRef(0);
  const statusRef = useRef(status);
  statusRef.current = status;
  const interactedRef = useRef(false);
  const tourRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const loadedRef = useRef<Set<string>>(new Set());
  const rafRef = useRef(0);
  const lastTickRef = useRef(0);
  const momentRef = useRef(moment);
  momentRef.current = moment;

  const risk = props.risk ?? deriveRisk(steps, done);
  const words = useMemo(() => summary.split(/\s+/).filter(Boolean), [summary]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries.some((e) => e.isIntersecting)), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const stopRaf = () => cancelAnimationFrame(rafRef.current);

  const finishClip = useCallback(() => {
    stopRaf();
    const idx = moments.findIndex((m) => m.id === momentRef.current?.id);
    if (tourRef.current && idx >= 0 && idx < moments.length - 1) {
      const next = moments[idx + 1];
      window.setTimeout(() => {
        if (tourRef.current && next) selectRef.current(next, true);
      }, 550);
      setStatus("paused");
      return;
    }
    tourRef.current = false;
    progressRef.current = 0;
    setSecond(0);
    setStatus("idle");
  }, [moments]);

  const runPlayback = useCallback(() => {
    stopRaf();
    lastTickRef.current = performance.now();
    const tick = (now: number) => {
      const clip = momentRef.current?.clip ?? 0;
      progressRef.current += (now - lastTickRef.current) / 1000;
      lastTickRef.current = now;
      if (progressRef.current >= clip) {
        progressRef.current = clip;
        setSecond(Math.floor(clip));
        finishClip();
        return;
      }
      setSecond((s) => (s === Math.floor(progressRef.current) ? s : Math.floor(progressRef.current)));
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [finishClip]);

  const play = useCallback(async () => {
    const m = momentRef.current;
    if (!m) return;
    if (progressRef.current >= m.clip) progressRef.current = 0;
    if (props.loadClip && !loadedRef.current.has(m.id)) {
      setStatus("loading");
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      try {
        await props.loadClip(m, ctrl.signal);
        loadedRef.current.add(m.id);
      } catch {
        if (!ctrl.signal.aborted) {
          setStatus("error");
          setAnnounce(`Clip unavailable for the ${formatClock(m.at)} moment.`);
        }
        return;
      }
    }
    setStatus("playing");
    setAnnounce(
      props.loadClip
        ? `Playing the ${formatClock(m.at)} clip.`
        : `Playing the ${formatClock(m.at)} clip. Simulated, no audio.`,
    );
    runPlayback();
  }, [props, runPlayback]);

  const select = useCallback(
    (m: CallMoment, tour = false) => {
      abortRef.current?.abort();
      stopRaf();
      progressRef.current = 0;
      setSecond(0);
      setMomentId(m.id);
      momentRef.current = m;
      props.onMomentChange?.(m);
      if (tour) {
        tourRef.current = true;
        void playRef.current();
      } else {
        setStatus("idle");
      }
    },
    [props],
  );
  const selectRef = useRef(select);
  selectRef.current = select;
  const playRef = useRef(play);
  playRef.current = play;

  const togglePlay = useCallback(() => {
    const s = statusRef.current;
    if (s === "playing") {
      stopRaf();
      setStatus("paused");
      setAnnounce("Paused.");
    } else if (s === "loading") {
      abortRef.current?.abort();
      setStatus("idle");
    } else {
      void play();
    }
  }, [play]);

  const seek = useCallback((seconds: number) => {
    const clip = momentRef.current?.clip ?? 0;
    progressRef.current = Math.min(clip, Math.max(0, seconds));
    setSecond(Math.floor(progressRef.current));
  }, []);

  const interact = useCallback(() => {
    if (!interactedRef.current) {
      interactedRef.current = true;
      tourRef.current = false;
    }
  }, []);
  // Tour: start once in view, pause off screen.
  const tourStartedRef = useRef(false);
  useEffect(() => {
    if (!inView) {
      if (statusRef.current === "playing") {
        stopRaf();
        setStatus("paused");
      }
      return;
    }
    if (!autoPlay || reduced || interactedRef.current) return;
    if (!tourStartedRef.current) {
      tourStartedRef.current = true;
      tourRef.current = true;
      void playRef.current();
    } else if (tourRef.current && statusRef.current === "paused") {
      void playRef.current();
    }
  }, [inView, autoPlay, reduced]);
  // Summary: think, then stream word chunks once in view.
  useEffect(() => {
    if (!inView || summaryPhase !== "waiting") return;
    if (reduced || !summary) {
      setSummaryWords(words.length);
      setSummaryPhase("done");
      return;
    }
    setSummaryPhase("thinking");
  }, [inView, summaryPhase, reduced, summary, words.length]);

  useEffect(() => {
    if (summaryPhase !== "thinking") return;
    const t = window.setTimeout(() => setSummaryPhase("streaming"), 700);
    return () => window.clearTimeout(t);
  }, [summaryPhase]);

  useEffect(() => {
    if (summaryPhase !== "streaming") return;
    const iv = window.setInterval(() => {
      setSummaryWords((w) => {
        const next = Math.min(words.length, w + 3 + Math.floor(Math.random() * 6));
        if (next >= words.length) {
          window.clearInterval(iv);
          setSummaryPhase("done");
        }
        return next;
      });
    }, 35);
    return () => window.clearInterval(iv);
  }, [summaryPhase, words.length]);

  const toggleStep = useCallback(
    (stepId: string) => {
      const step = steps.find((s) => s.id === stepId);
      if (!step) return;
      const nextDone = { ...done, [stepId]: !done[stepId] };
      setDone(nextDone);
      props.onNextStepChange?.(step, Boolean(nextDone[stepId]));
      const nextRisk = props.risk ?? deriveRisk(steps, nextDone);
      setAnnounce(`${nextDone[stepId] ? "Done" : "Reopened"}: ${step.label}.` +
        (nextRisk !== risk ? ` Deal risk is now ${nextRisk}.` : ""));
    },
    [done, props, risk, steps],
  );

  useEffect(() => () => {
    stopRaf();
    abortRef.current?.abort();
  }, []);

  return {
    rootRef, moments, steps, summary, words, moment, status, second,
    progressRef, announce, done, risk, summaryPhase, summaryWords,
    reduced, select, togglePlay, seek, interact, toggleStep,
  };
}
