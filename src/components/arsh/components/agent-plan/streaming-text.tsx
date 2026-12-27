"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { splitChunks } from "./helpers";

const Chunk = memo(function Chunk({ text, reduced }: { text: string; reduced: boolean }) {
  return (
    <motion.span
      className="inline whitespace-pre-wrap"
      initial={reduced ? { opacity: 1 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={reduced ? { duration: 0 } : { duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
    >
      {text}
    </motion.span>
  );
});

export interface StreamingTextProps {
  text: string;
  reduced: boolean;
  label?: string;
  className?: string;
  onComplete?: () => void;
}

/**
 * Reveals a line a few words at a time on one requestAnimationFrame clock with catch-up.
 * Chunks are memoized and keyed by index, so settled spans never re-render or remount.
 */
export function StreamingText({ text, reduced, label, className, onComplete }: StreamingTextProps) {
  const chunks = useMemo(() => splitChunks(text, 2), [text]);
  const [visible, setVisible] = useState(reduced ? chunks.length : 0);
  const completedRef = useRef(false);
  const completeCallback = useRef(onComplete);

  useEffect(() => {
    completeCallback.current = onComplete;
  });

  useEffect(() => {
    completedRef.current = false;
    if (reduced) {
      setVisible(chunks.length);
      return;
    }
    setVisible(0);
    let frame = 0;
    let last = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      const target = Math.min(chunks.length, Math.max(1, Math.floor(elapsed / 34) + 1));
      if (target !== last) {
        last = target;
        setVisible(target);
      }
      if (target < chunks.length) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [chunks, reduced]);

  useEffect(() => {
    if (chunks.length === 0 || visible < chunks.length || completedRef.current) return;
    completedRef.current = true;
    completeCallback.current?.();
  }, [visible, chunks.length]);

  return (
    <span className={className} aria-label={label}>
      <span aria-hidden="true">
        {chunks.map((chunk, index) =>
          index < visible ? <Chunk key={index} text={chunk} reduced={reduced} /> : null,
        )}
      </span>
    </span>
  );
}
