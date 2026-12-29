import { motion, type Transition } from "motion/react";

export interface PadlockCaptionProps {
  locked: boolean;
  onLabel: string;
  offLabel: string;
  onDescription: string;
  offDescription: string;
  reduced: boolean;
  transition: Transition;
}

/**
 * State word and description under the padlock. Both states share one
 * grid cell each, so the caption never changes size when toggling.
 */
export function PadlockCaption({
  locked,
  onLabel,
  offLabel,
  onDescription,
  offDescription,
  reduced,
  transition,
}: PadlockCaptionProps) {
  const showDesc = onDescription !== "" || offDescription !== "";
  return (
    <div className="mt-4 w-fit max-w-full text-center" aria-hidden="true">
      <span className="grid overflow-hidden">
        {[
          { word: onLabel, active: locked, accentWord: true },
          { word: offLabel, active: !locked, accentWord: false },
        ].map(({ word, active, accentWord }) => (
          <motion.span
            key={word}
            className={`col-start-1 row-start-1 text-[15px] leading-[21.75px] font-medium ${
              accentWord
                ? "text-(--pad-accent) dark:text-[oklch(from_var(--pad-accent)_calc(max(l,min(l+0.13,0.68)))_c_h)]"
                : "text-foreground"
            }`}
            initial={false}
            animate={{
              y: reduced ? 0 : active ? 0 : accentWord ? -14 : 14,
              opacity: active ? 1 : 0,
            }}
            transition={transition}
          >
            <bdi>{word}</bdi>
          </motion.span>
        ))}
      </span>
      {showDesc ? (
        <span className="mt-0.5 grid">
          {[
            { text: onDescription, active: locked },
            { text: offDescription, active: !locked },
          ].map(({ text, active }) => (
            <motion.span
              key={text}
              className="col-start-1 row-start-1 text-[13px] leading-[18.85px] text-text-secondary"
              initial={false}
              animate={{ y: reduced ? 0 : active ? 0 : 5, opacity: active ? 1 : 0 }}
              transition={transition}
            >
              <bdi>{text}</bdi>
            </motion.span>
          ))}
        </span>
      ) : null}
    </div>
  );
}
