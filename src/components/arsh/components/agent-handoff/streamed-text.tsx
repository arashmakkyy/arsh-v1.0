"use client";

import { memo } from "react";
import { motion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";

const CHUNK_SIZES = [4, 5, 3, 6, 4, 7, 5, 3] as const;

/**
 * Split text into stable 3–7 word chunks so appended streaming text keeps
 * earlier chunk boundaries intact and only new chunks fade in.
 */
export function splitIntoChunks(text: string): string[] {
  const tokens = text.match(/\S+\s*/g);
  if (!tokens) return text ? [text] : [];
  const chunks: string[] = [];
  let index = 0;
  let sizeIndex = 0;
  while (index < tokens.length) {
    const size = CHUNK_SIZES[sizeIndex % CHUNK_SIZES.length] ?? 4;
    chunks.push(tokens.slice(index, index + size).join(""));
    index += size;
    sizeIndex += 1;
  }
  return chunks;
}

export interface StreamedTextProps {
  text: string;
  streaming?: boolean;
  reduced: boolean;
}

export const StreamedText = memo(function StreamedText({
  text,
  streaming = false,
  reduced,
}: StreamedTextProps) {
  if (!streaming || reduced) {
    return (
      <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">{text}</span>
    );
  }

  const chunks = splitIntoChunks(text);
  const fade = pickTransition(reduced, {
    duration: 0.14,
    ease: [...motionTokens.ease.standard] as [number, number, number, number],
  });

  return (
    <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">
      {chunks.map((chunk, index) => (
        <motion.span
          key={index}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={fade}
        >
          {chunk}
        </motion.span>
      ))}
    </span>
  );
});
