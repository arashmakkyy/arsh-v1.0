import { useState } from "react";
import { motion } from "motion/react";
import { SandText } from "../../components/arsh/components/sand-text";

const WORDS = ["Dunes", "Hourglass", "Shore"];

/**
 * Reference scene: a 720x240 surface card holding accent sand letters,
 * with a segmented word switcher below. On narrow screens the card chrome
 * drops and the letters run borderless.
 */
export function SandTextDemo() {
  const [word, setWord] = useState(WORDS[0] ?? "Dunes");
  return (
    <div className="flex min-h-full w-full flex-col items-center justify-center gap-4 p-6">
      <div className="@container flex h-60 w-full max-w-[720px] items-center justify-center rounded-3xl px-3 max-sm:bg-transparent sm:border sm:border-border sm:bg-surface ">
        <SandText text={word} className="text-[17cqw] text-accent dark:text-[oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h)]" />
      </div>
      <div
        role="tablist"
        aria-label="Word"
        className="flex rounded-[14px] bg-surface-muted p-1"
      >
        {WORDS.map((w) => {
          const active = w === word;
          return (
            <button
              key={w}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setWord(w)}
              className={`relative h-[30px] rounded-[10px] px-3 text-[13px] font-medium leading-[18.85px] tracking-[-0.07px] ${
                active ? "text-accent" : "text-secondary"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="sand-text-pill"
                  className="absolute inset-0 rounded-[10px] bg-surface shadow-sm"
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
              )}
              <span className="relative">
                <bdi>{w}</bdi>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
