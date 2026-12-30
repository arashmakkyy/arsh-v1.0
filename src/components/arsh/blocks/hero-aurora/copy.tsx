import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";

export function Headline({ title }: { title: ReactNode }) {
  const reduced = useReducedMotion();
  if (typeof title !== "string") return <>{title}</>;
  const words = title.split(" ");
  return (
    <>
      {words.map((word, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={pickTransition(reduced, {
            duration: 0.7,
            ease: motionTokens.ease.enter,
            delay: reduced ? 0 : 0.08 + i * 0.09,
          })}
        >
          {word}
          {i < words.length - 1 ? "\u00A0" : ""}
        </motion.span>
      ))}
    </>
  );
}

export function Rise({
  children,
  delay,
  className,
}: {
  children: ReactNode;
  delay: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={pickTransition(reduced, {
        duration: 0.65,
        ease: motionTokens.ease.enter,
        delay: reduced ? 0 : delay,
      })}
    >
      {children}
    </motion.div>
  );
}

