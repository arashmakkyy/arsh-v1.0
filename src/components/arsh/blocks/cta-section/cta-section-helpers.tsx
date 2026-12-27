"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { Check } from "lucide-react";
import styles from "./cta-section.classes";

export interface SetupVisualProps {
  workspace?: string;
  steps?: string[];
  faces?: string[];
  reduced: boolean;
}

/** A setup card that ticks through its steps once it scrolls into view. */
export function SetupVisual({
  reduced,
  workspace = "Workspace",
  steps = ["Create workspace", "Invite teammates", "Ship first project"],
  faces = [],
}: SetupVisualProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: .5 });
  const total = steps.length;
  const [step, setStep] = useState(0);
  const shown = reduced ? total : step;

  useEffect(() => {
    if (!inView || reduced || total === 0) return;
    const timers = steps.map((_, index) => window.setTimeout(() => setStep(index + 1), 520 + index * 620));
    return () => timers.forEach(window.clearTimeout);
  }, [inView, reduced, steps, total]);

  return <div ref={ref} className={styles.setup} aria-hidden="true" data-done={shown === total ? "" : undefined}>
    <div className={styles.setupHead}>
      <span className={styles.workspaceMark}>{workspace.charAt(0)}</span>
      <span className={styles.setupTitle}>{workspace}</span>
      <span className={styles.setupStatus}>
        <span data-shown={shown < total ? "" : undefined}>Setting up</span>
        <span data-shown={shown === total ? "" : undefined}>Ready</span>
      </span>
    </div>
    <div className={styles.progress}><span style={{ transform: `scaleX(${total ? shown / total : 0})` }} /></div>
    <ol className={styles.steps}>
      {steps.map((label, index) => {
        const done = index < shown;
        return <li key={label} className={styles.step} data-done={done ? "" : undefined} data-active={index === shown ? "" : undefined}>
          <span className={styles.stepMark}><Check size={12} strokeWidth={2.75} /></span>
          <span className={styles.stepLabel}>{label}</span>
          {index === total - 1 && <span className={styles.stepFaces}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {faces.map((src, face) => <img key={src} src={src} alt="" width={22} height={22} style={{ transitionDelay: `${face * 60}ms` }} />)}
          </span>}
        </li>;
      })}
    </ol>
  </div>;
}
