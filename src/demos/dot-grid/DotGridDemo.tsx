import { useState } from "react";
import { motion } from "motion/react";
import { DotGrid } from "../../components/arsh/components/dot-grid";

const OPTIONS = [
  { label: "Dense", gap: 14 },
  { label: "Default", gap: 22 },
  { label: "Loose", gap: 32 },
] as const;

/**
 * Reference scene: a 720x420 surface card holding the dot field, with a
 * floating density segment (Dense / Default / Loose) at the bottom center.
 * On narrow screens the card chrome drops and the field runs full-bleed.
 */
export function DotGridDemo() {
  const [gap, setGap] = useState<number>(22);

  return (
    <div className="flex min-h-full w-full items-center justify-center p-2 sm:p-8">
      <DotGrid
        gap={gap}
        className="h-[420px] w-full max-w-[720px] bg-surface max-sm:bg-transparent sm:rounded-[24px] sm:border sm:border-border"
      >
        <div className="absolute inset-x-0 bottom-[19px] flex justify-center">
          <div
            role="group"
            aria-label="Dot density"
            className="flex h-8 items-center rounded-[14px] border border-border bg-surface/80 p-[2px] backdrop-blur"
          >
            {OPTIONS.map((option) => {
              const active = gap === option.gap;
              return (
                <button
                  key={option.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setGap(option.gap)}
                  className={`relative h-[26px] w-[76px] rounded-[11px] text-[13px] leading-none outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent ${
                    active
                      ? "text-control-thumb"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="dot-grid-density"
                      className="absolute inset-0 rounded-[11px] bg-accent dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]"
                      transition={{ type: "spring", stiffness: 520, damping: 38 }}
                    />
                  ) : null}
                  <span className="relative">{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </DotGrid>
    </div>
  );
}
