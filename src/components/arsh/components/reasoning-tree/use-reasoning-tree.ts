"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { outlineOrder, buildSearch } from "./search";
import { fill, type ReasoningTreeLabels, type ReasoningTreeProps } from "./types";

const STEP_DURATIONS = [700, 650, 850, 650, 650, 850, 650, 650, 900];

export function useReasoningTree(props: ReasoningTreeProps, labels: ReasoningTreeLabels) {
const { thoughts = [], beamWidth: controlledBeam, defaultBeamWidth = 2, onBeamWidthChange,
  seed = 7, autoPlay = true, loop = false, speed = 1, onAnswer } = props;
const [uncontrolledBeam, setUncontrolledBeam] = useState(defaultBeamWidth);
const beamWidth = Math.min(3, Math.max(1, controlledBeam ?? uncontrolledBeam));
const result = useMemo(() => buildSearch(thoughts, beamWidth, seed), [thoughts, beamWidth, seed]);
const potentialRows = useMemo(
  () =>
    Math.max(
      ...[1, 2, 3].map((beam) =>
        Math.max(...buildSearch(thoughts, beam, seed).proposed.map((ids) => ids.length)),
      ),
    ),
  [thoughts, seed],
);
const reduced = useReducedMotion() ?? false;
const [step, setStep] = useState(0);
const [playing, setPlaying] = useState(false);
const [announcement, setAnnouncement] = useState("");
const [focusId, setFocusId] = useState("question");
const [width, setWidth] = useState(744);
const [rtl, setRtl] = useState(false);
const rootRef = useRef<HTMLDivElement>(null);
const nodeRefs = useRef(new Map<string, HTMLDivElement>());
const startedRef = useRef(false);
const answeredRef = useRef(false);
const narrow = width < 670;
const finished = step >= 9;

const status = useMemo(() => {
  if (finished) return labels.answerFound;
  if (step === 0) return playing ? labels.reading : labels.ready;
  const depth = Math.ceil(step / 3) - 1;
  const count = result.proposed[depth]?.length ?? 0;
  const phase = step % 3;
  if (phase === 1)
    return fill(playing ? labels.proposing : labels.proposed, { count });
  if (phase === 2) return fill(playing ? labels.scoring : labels.scoredStatus, { count });
  return fill(playing ? labels.keeping : labels.keptStatus, { count: beamWidth });
}, [beamWidth, finished, labels, playing, result, step]);

useEffect(() => {
  const root = rootRef.current;
  if (!root) return;
  const observer = new ResizeObserver(() => {
    setWidth(root.clientWidth);
    setRtl(getComputedStyle(root).direction === "rtl");
  });
  observer.observe(root);
  return () => observer.disconnect();
}, []);

useEffect(() => {
  if (reduced && !startedRef.current) {
    startedRef.current = true;
    setStep(9);
  }
}, [reduced]);

useEffect(() => {
  const root = rootRef.current;
  if (!root || !autoPlay || reduced || startedRef.current) return;
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting) && !startedRef.current) {
        startedRef.current = true;
        setPlaying(true);
        observer.disconnect();
      }
    },
    { threshold: 0.35 },
  );
  observer.observe(root);
  return () => observer.disconnect();
}, [autoPlay, reduced]);

useEffect(() => {
  if (!playing || finished || speed <= 0) return;
  const timer = window.setTimeout(
    () => setStep((value) => Math.min(9, value + 1)),
    (STEP_DURATIONS[step] ?? 650) / speed,
  );
  return () => window.clearTimeout(timer);
}, [finished, playing, speed, step]);

useEffect(() => {
  if (!finished) return;
  setPlaying(false);
  if (!answeredRef.current && result.answerId) {
    answeredRef.current = true;
    const answer = result.byId.get(result.answerId);
    if (answer) {
      setAnnouncement(
        fill(labels.answerAnnouncement, { score: answer.score.toFixed(2), text: answer.text }),
      );
      onAnswer?.({
        answer: answer.thought,
        path: result.pathIds
          .map((id) => result.byId.get(id)?.thought)
          .filter((thought) => thought !== undefined),
        beamWidth,
      });
    }
  }
  if (loop && !reduced) {
    const timer = window.setTimeout(() => {
      answeredRef.current = false;
      setStep(0);
      setPlaying(true);
    }, 4000);
    return () => window.clearTimeout(timer);
  }
}, [beamWidth, finished, labels, loop, onAnswer, reduced, result]);

const restart = useCallback(
  (play: boolean) => {
    answeredRef.current = false;
    startedRef.current = true;
    setStep(0);
    setPlaying(play && !reduced);
    setAnnouncement("");
  },
  [reduced],
);

const handleBeamWidth = useCallback(
  (value: number) => {
    if (controlledBeam === undefined) setUncontrolledBeam(value);
    onBeamWidthChange?.(value);
    restart(true);
  },
  [controlledBeam, onBeamWidthChange, restart],
);

const handlePlayPause = useCallback(() => {
  if (finished) {
    restart(true);
    return;
  }
  startedRef.current = true;
  setPlaying((value) => {
    if (value) setAnnouncement(status);
    return !value;
  });
}, [finished, restart, status]);

const handleStep = useCallback(() => {
  startedRef.current = true;
  setPlaying(false);
  setStep((value) => Math.min(9, value + 1));
}, []);

useEffect(() => {
  if (!playing && step > 0 && !finished) setAnnouncement(status);
}, [finished, playing, status, step]);

const focusNode = useCallback((id: string) => {
  setFocusId(id);
  nodeRefs.current.get(id)?.focus();
}, []);

const handleKeyDown = useCallback(
  (event: KeyboardEvent, id: string) => {
    const proposed = new Set(result.proposed.flat());
    const visible = (nodeId: string) => proposed.has(nodeId);
    let target: string | null = null;
    if (event.key === "Home") target = "question";
    else if (event.key === "End") target = finished ? result.answerId : null;
    else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      const delta = event.key === "ArrowDown" ? 1 : -1;
      if (narrow) {
        const order = ["question", ...outlineOrder(result).map((node) => node.id)];
        target = order[order.indexOf(id) + delta] ?? null;
      } else if (id !== "question") {
        const node = result.byId.get(id);
        const siblings = result.proposed[(node?.depth ?? 1) - 1] ?? [];
        target = siblings[siblings.indexOf(id) + delta] ?? null;
      }
    } else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      const forward = (event.key === "ArrowRight") !== rtl;
      if (forward) {
        const childIds =
          id === "question"
            ? (result.proposed[0] ?? [])
            : (result.byId.get(id)?.childIds.filter(visible) ?? []);
        target =
          [...childIds].sort(
            (a, b) => (result.byId.get(b)?.score ?? 0) - (result.byId.get(a)?.score ?? 0),
          )[0] ?? null;
      } else if (id !== "question") {
        target = result.byId.get(id)?.parentId ?? "question";
      }
    }
    if (target) {
      event.preventDefault();
      focusNode(target);
    }
  },
  [finished, focusNode, narrow, result, rtl],
);


return { result, potentialRows, reduced, step, playing, announcement, focusId, setFocusId,
  width, rtl, narrow, finished, status, beamWidth, rootRef, nodeRefs, handleBeamWidth,
  handlePlayPause, handleStep, restart, handleKeyDown };
}
