import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, LoaderCircle } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import type { CelebrateStatus } from "./celebrate-button";

function PhaseContent({ status, label }: { status: CelebrateStatus; label: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      {status === "pending" ? (
        <LoaderCircle size={16} strokeWidth={1.5} aria-hidden="true" className="shrink-0 animate-spin" />
      ) : status === "success" ? (
        <Check size={16} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
      ) : null}
      <span>{label}</span>
    </span>
  );
}

/**
 * Label slot whose width springs to fit the incoming phase while the label
 * rises out of a blur. Width is measured from a hidden copy of the phase.
 */
export function LabelSlot({
  status,
  label,
  reduceMotion,
}: {
  status: CelebrateStatus;
  label: ReactNode;
  reduceMotion: boolean;
}) {
  const measureRef = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number | undefined>(undefined);

  useLayoutEffect(() => {
    const el = measureRef.current;
    if (!el) return;
    const update = () => setWidth(el.offsetWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [label, status]);

  return (
    <span className="relative inline-flex h-[19px] items-center">
      <span ref={measureRef} aria-hidden="true" className="invisible absolute">
        <PhaseContent status={status} label={label} />
      </span>
      <motion.span
        className="relative inline-flex items-center overflow-visible"
        animate={width === undefined ? undefined : { width }}
        transition={pickTransition(reduceMotion, motionTokens.spring.responsive)}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={status}
            className="inline-flex items-center"
            initial={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 7, filter: `blur(${motionTokens.morph.blur}px)` }
            }
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -7, filter: `blur(${motionTokens.morph.blur}px)` }
            }
            transition={pickTransition(reduceMotion, {
              duration: motionTokens.morph.enterDuration,
              ease: motionTokens.ease.enter,
            })}
          >
            <PhaseContent status={status} label={label} />
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </span>
  );
}
