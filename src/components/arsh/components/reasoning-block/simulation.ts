import { useCallback, useEffect, useRef, useState } from "react";
import type { ReasoningStatus, ReasoningStep } from "./types";

interface Scenario {
  model: string;
  steps: ReasoningStep[];
}

const SCENARIOS: Scenario[] = [
  {
    model: "Claude Opus 5.5",
    steps: [
      { title: "Reading the webhook handler", text: "Each delivery runs the order handler again." },
      { title: "Checking retries", text: "A slow receipt delays the response and triggers a retry." },
      { title: "Tracing the second charge", text: "All 37 duplicate charges followed retries with new keys." },
      { title: "Choosing a fix", text: "Reuse the invoice ID and queue the receipt." },
    ],
  },
  {
    model: "Claude Sonnet 5.5",
    steps: [
      { title: "Checking calendars", text: "Eleven of 14 guests can attend on Nov 12." },
      { title: "Comparing venue options", text: "Kraftwerk can hold the room until Friday." },
      { title: "Comparing dates", text: "All 14 guests can attend on Nov 19 at the same price." },
      { title: "Drafting the answer", text: "Confirm Nov 19 with the team and venue." },
    ],
  },
];

type Phase = "thinking" | "done-collapsed" | "done-open" | "stopped";

export interface Simulation {
  reasoning: string;
  status: ReasoningStatus;
  modelName: string;
  open: boolean;
  setOpen: (open: boolean) => void;
  stop: () => void;
}

/** Self-playing simulated session used when no reasoning/status is passed. */
export function useSimulation(enabled: boolean, paused: boolean): Simulation {
  const [scenario, setScenario] = useState(0);
  const [phase, setPhase] = useState<Phase>("thinking");
  const [revealed, setRevealed] = useState(0); // characters of joined text
  const [userOpen, setUserOpen] = useState<boolean | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const current = SCENARIOS[scenario % SCENARIOS.length] ?? SCENARIOS[0]!;
  const full = current.steps
    .map((step) => `**${step.title}**\n${step.text}`)
    .join("\n\n");

  useEffect(() => {
    if (!enabled) return;
    let timer: ReturnType<typeof setTimeout>;
    const schedule = (ms: number, fn: () => void) => {
      timer = setTimeout(() => {
        if (pausedRef.current) schedule(300, fn);
        else fn();
      }, ms);
    };
    if (phase === "thinking") {
      if (revealed < full.length) {
        // Reveal roughly one clause per tick, always landing on a space.
        const next = Math.min(full.length, revealed + 34);
        let at = next >= full.length ? full.length : full.indexOf(" ", next);
        if (at === -1) at = full.length;
        // Never jump from a step's text straight into the next step's text:
        // land on the next heading first so the completed sentence settles
        // in the live preview for a tick before streaming moves on.
        const boundary = /\n\n\*\*[^*]+\*\*\n/g;
        let match: RegExpExecArray | null;
        while ((match = boundary.exec(full)) !== null) {
          const headingEnd = match.index + match[0].length;
          if (revealed < match.index && at > headingEnd) at = headingEnd;
        }
        schedule(380, () => setRevealed(at));
      } else {
        schedule(350, () => setPhase("done-collapsed"));
      }
    } else if (phase === "done-collapsed") {
      schedule(900, () => setPhase("done-open"));
    } else if (phase === "done-open" || phase === "stopped") {
      schedule(phase === "stopped" ? 2600 : 4200, () => {
        setScenario((s) => s + 1);
        setRevealed(0);
        setPhase("thinking");
      });
    }
    return () => clearTimeout(timer);
  }, [enabled, phase, revealed, full]);

  const stop = useCallback(() => {
    setPhase("stopped");
    setUserOpen(false);
  }, []);
  const setOpen = useCallback((open: boolean) => setUserOpen(open), []);

  return {
    reasoning: full.slice(0, revealed),
    status: phase === "thinking" ? "thinking" : phase === "stopped" ? "stopped" : "done",
    modelName: current.model,
    open: userOpen ?? phase === "done-open",
    setOpen,
    stop,
  };
}
