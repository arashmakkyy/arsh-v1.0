import { motion, useReducedMotion } from "motion/react";
import { pickTransition } from "../../lib/motion-tokens";
import type { WorkflowStep } from "./types";

interface Props {
  step: WorkflowStep;
  activePathId: string | null;
  onSelect: (id: string) => void;
}

export function PathTabs({ step, activePathId, onSelect }: Props) {
  const reduced = useReducedMotion();
  if (!step.paths) return null;
  return (
    <div role="radiogroup" aria-label={step.title} className="flex gap-1 pb-1 pt-1.5">
      {step.paths.map((path, i) => {
        const active = path.id === activePathId;
        return (
          <button
            key={path.id}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onSelect(path.id)}
            onKeyDown={(e) => {
              const paths = step.paths ?? [];
              const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
              let next = -1;
              if (e.key === "ArrowRight") next = (i + (rtl ? -1 : 1) + paths.length) % paths.length;
              else if (e.key === "ArrowLeft") next = (i + (rtl ? 1 : -1) + paths.length) % paths.length;
              else if (e.key === "Home") next = 0;
              else if (e.key === "End") next = paths.length - 1;
              if (next >= 0) {
                e.preventDefault();
                const target = paths[next];
                if (target) {
                  onSelect(target.id);
                  const group = e.currentTarget.parentElement;
                  requestAnimationFrame(() =>
                    group?.querySelectorAll<HTMLButtonElement>("[role=radio]")[next]?.focus());
                }
              }
            }}
            className={`relative h-7 rounded-lg px-2 text-[12px] leading-4 transition-colors focus-visible:outline-2 focus-visible:outline-focus ${active ? "text-accent" : "text-muted hover:text-foreground"}`}
          >
            {active ? (
              <motion.span
                layoutId="ai-workflow-path"
                className="absolute inset-0 rounded-lg bg-accent/10"
                transition={pickTransition(reduced, { type: "spring", visualDuration: 0.22, bounce: 0 })}
              />
            ) : null}
            <span className="relative">{path.label}</span>
          </button>
        );
      })}
    </div>
  );
}
