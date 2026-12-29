import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";

export interface FaceSize {
  width: number;
  height: number;
}

export function useMeasuredSize() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState<FaceSize | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) setSize({ width, height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, size };
}

export function PillIcon() {
  return (
    <svg
      className="size-4 flex-none text-[var(--fm-accent)]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
      <path d="M8.5 9.5h6" />
      <path d="M8.5 13.5h8" />
    </svg>
  );
}

export function SuccessCheck({ reduced }: { reduced: boolean }) {
  const green = "oklch(from var(--tone-green) l c 150)";
  return (
    <svg className="size-5 flex-none" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <motion.circle
        cx="12"
        cy="12"
        r="9"
        stroke={green}
        strokeWidth="2"
        initial={{ pathLength: reduced ? 1 : 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: reduced ? 0 : 0.45, ease: motionTokens.ease.enter }}
      />
      <motion.path
        d="m8.5 12.2 2.4 2.4 4.6-5"
        stroke={green}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: reduced ? 1 : 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: reduced ? 0 : 0.35, delay: reduced ? 0 : 0.3, ease: motionTokens.ease.enter }}
      />
    </svg>
  );
}

