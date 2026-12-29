import { useCallback, useEffect, useRef, useState } from "react";
import type { NoteState } from "./parts";
import { fill, type AiFeatureLaunchLabels } from "./types";

interface Options {
  stepCount: number;
  step: number | undefined;
  defaultStep: number;
  onStepChange?: (index: number) => void;
  autoPlay: boolean;
  stepDuration: number;
  reduced: boolean;
  enabled: boolean | undefined;
  defaultEnabled: boolean;
  onEnabledChange?: (enabled: boolean, signal: AbortSignal) => Promise<void> | void;
  onTry?: (signal: AbortSignal) => Promise<void> | void;
  workspaceName: string;
  memberCount: number;
  labels: AiFeatureLaunchLabels;
}

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const id = window.setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        window.clearTimeout(id);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });

export function useLaunch(opts: Options) {
  const [internalStep, setInternalStep] = useState(opts.defaultStep);
  const step = Math.min(opts.step ?? internalStep, opts.stepCount - 1);
  const [time, setTime] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(true);
  const [announcement, setAnnouncement] = useState("");
  const rootRef = useRef<HTMLElement | null>(null);
  const timeRef = useRef(0);
  const stepRef = useRef(step);
  stepRef.current = step;
  const optsRef = useRef(opts);
  optsRef.current = opts;

  const goTo = useCallback((index: number) => {
    const o = optsRef.current;
    const next = ((index % o.stepCount) + o.stepCount) % o.stepCount;
    timeRef.current = 0;
    setTime(0);
    if (o.step === undefined) setInternalStep(next);
    o.onStepChange?.(next);
  }, []);

  const interact = useCallback(() => setStopped(true), []);

  // One shared loop clock: drives the mini demo, the dot fill and autoplay.
  useEffect(() => {
    if (opts.reduced || hovered || !visible) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100);
      last = now;
      if (!document.hidden) {
        timeRef.current += dt;
        const o = optsRef.current;
        if (timeRef.current >= o.stepDuration) {
          if (o.autoPlay && !stopped) {
            goTo(stepRef.current + 1);
          } else {
            timeRef.current %= o.stepDuration;
          }
        }
        const grid = Math.floor(timeRef.current / 40) * 40;
        setTime((prev) => (prev === grid ? prev : grid));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [opts.reduced, hovered, visible, stopped, goTo]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? true), {
      threshold: 0.2,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // --- Workspace switch -------------------------------------------------
  const [internalEnabled, setInternalEnabled] = useState(opts.defaultEnabled);
  const enabled = opts.enabled ?? internalEnabled;
  const [pending, setPending] = useState<boolean | null>(null);
  const [note, setNote] = useState<NoteState>({ kind: "admin" });
  const saveAbort = useRef<AbortController | null>(null);
  const shownEnabled = pending ?? enabled;

  const toggle = useCallback(
    (next: boolean) => {
      const o = optsRef.current;
      interact();
      if (saveAbort.current) {
        // Toggling again while saving cancels and reverts.
        saveAbort.current.abort();
        saveAbort.current = null;
        setPending(null);
        setNote({ kind: "admin" });
        setAnnouncement(o.labels.saveCancelled);
        return;
      }
      const controller = new AbortController();
      saveAbort.current = controller;
      setPending(next);
      setNote({ kind: "saving", enabled: next });
      const simulated = !o.onEnabledChange;
      const run = simulated
        ? wait(900, controller.signal)
        : Promise.resolve(o.onEnabledChange?.(next, controller.signal));
      run.then(
        () => {
          if (controller.signal.aborted) return;
          saveAbort.current = null;
          setPending(null);
          if (o.enabled === undefined) setInternalEnabled(next);
          setNote({ kind: "saved", enabled: next, simulated });
          setAnnouncement(
            `${next ? "On" : "Off"} for ${o.workspaceName}.${simulated ? ` ${o.labels.simulatedSaved}` : ""}`,
          );
        },
        () => {
          if (controller.signal.aborted) return;
          saveAbort.current = null;
          setPending(null);
          setNote({ kind: "error" });
          setAnnouncement(o.labels.saveError);
        },
      );
    },
    [interact],
  );

  // --- Try it now --------------------------------------------------------
  const [trying, setTrying] = useState(false);
  const [footerNote, setFooterNote] = useState<string | null>(null);
  const footerTimer = useRef<number | undefined>(undefined);
  const flashFooter = useCallback((text: string) => {
    setFooterNote(text);
    window.clearTimeout(footerTimer.current);
    footerTimer.current = window.setTimeout(() => setFooterNote(null), 3600);
  }, []);

  const tryNow = useCallback(() => {
    const o = optsRef.current;
    interact();
    if (trying) return;
    const controller = new AbortController();
    setTrying(true);
    const simulated = !o.onTry;
    const run = simulated ? wait(900, controller.signal) : Promise.resolve(o.onTry?.(controller.signal));
    run.then(
      () => {
        setTrying(false);
        if (simulated) {
          flashFooter(o.labels.simulatedOpened);
          setAnnouncement(o.labels.simulatedOpened);
        }
      },
      () => setTrying(false),
    );
  }, [interact, trying, flashFooter]);

  const learnMore = useCallback(
    (handler?: () => void) => {
      interact();
      if (handler) handler();
      else {
        flashFooter(optsRef.current.labels.simulatedDocs);
        setAnnouncement(optsRef.current.labels.simulatedDocs);
      }
    },
    [interact, flashFooter],
  );

  useEffect(
    () => () => {
      saveAbort.current?.abort();
      window.clearTimeout(footerTimer.current);
    },
    [],
  );

  return {
    rootRef,
    step,
    time,
    goTo,
    interact,
    setHovered,
    autoplayRunning: opts.autoPlay && !stopped && !opts.reduced,
    shownEnabled,
    note,
    toggle,
    trying,
    tryNow,
    learnMore,
    footerNote,
    announcement,
    fillNote: (template: string) => fill(template, { count: opts.memberCount }),
  };
}
