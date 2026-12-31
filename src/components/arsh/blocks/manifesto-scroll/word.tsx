import { motion, useTransform, type MotionValue } from "motion/react";
import { wordOffset, type ParsedWord } from "./data";
import { motionTokens } from "./motion";

/**
 * Highlight ink: the first series color lifted to full reading strength —
 * saturated in light, lightened in dark so it stays legible on the surface.
 */
export const HIGHLIGHT =
  "light-dark(oklch(from var(--series-1) calc(l + 0.03) calc(c + 0.09) calc(h + 19)), oklch(from var(--series-1) calc(l - 0.055) calc(c + 0.03) calc(h + 15)))";

/** Words the reading head spans: several light at once, like a reading head. */
export const HEAD_SPAN = 3.2;

interface WordProps {
  word: ParsedWord;
  /** Reading-head position in word units. */
  head: MotionValue<number>;
  /** Whether this word's sentence has locked. */
  locked: boolean;
  reduced: boolean;
  trailingSpace: boolean;
}

/**
 * One word in three layers: faint base type (the real text), a highlight
 * layer that fades in as the reading head passes, and — for non-accent
 * words — an ink layer that settles in when the sentence locks.
 */
export function Word({ word, head, locked, reduced, trailingSpace }: WordProps) {
  const lit = useTransform(head, (h) =>
    Math.min(1, Math.max(0, (h - word.index) / HEAD_SPAN)),
  );
  const loose = useTransform(lit, (v) => (1 - v) * (1 - v));
  const offset = wordOffset(word.index);
  const x = useTransform(loose, (s) => (reduced ? 0 : offset.x * s));
  const y = useTransform(loose, (s) => (reduced ? 0 : offset.y * s));
  const rotate = useTransform(loose, (s) => (reduced ? 0 : offset.rotate * s));
  const delay = word.sentenceIndex * 0.02;

  return (
    <span>
      <motion.span
        className="relative inline-block"
        style={{ x, y, rotate }}
        animate={{ scale: locked && !reduced ? [1, 0.94, 1] : 1 }}
        transition={{ duration: 0.45, delay, ease: motionTokens.ease.standard }}
      >
        <span className="opacity-[0.32]">{word.text}</span>
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 block"
          style={{ opacity: lit, color: HIGHLIGHT }}
        >
          {word.text}
        </motion.span>
        {!word.accent && (
          <motion.span
            aria-hidden="true"
            className="absolute inset-0 block text-foreground"
            initial={{ opacity: 0 }}
            animate={{ opacity: locked ? 1 : 0 }}
            transition={{ duration: reduced ? 0.12 : 0.5, delay, ease: motionTokens.ease.standard }}
          >
            {word.text}
          </motion.span>
        )}
      </motion.span>
      {trailingSpace ? " " : null}
    </span>
  );
}
