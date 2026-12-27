"use client";

import { motion, useReducedMotion } from "motion/react";
import { supportLabels } from "../labels";
import { Avatar } from "../ui/avatar";

const DOTS = [0, 1, 2];

/** Three bouncing dots shown while the customer is typing a live chat reply. */
export function TypingIndicator({ name, src }: { name: string; src?: string }) {
  const reduced = useReducedMotion();

  return (
    <div role="status" aria-label={supportLabels.thread.typing(name)} className="mt-3 flex items-start gap-2.5">
      <Avatar name={name} src={src} size={28} />
      <div className="flex h-[34px] items-center gap-1 rounded-2xl rounded-es-[6px] bg-foreground/5 px-3.5 dark:bg-foreground/[0.08]">
        {DOTS.map((index) => (
          <motion.span
            key={index}
            aria-hidden="true"
            className="block size-[5px] flex-none rounded-full bg-muted"
            animate={reduced ? undefined : { y: [0, -2, 0], opacity: [1, 0.35, 1] }}
            transition={
              reduced
                ? { duration: 0 }
                : { duration: 1.1, ease: "easeInOut", repeat: Infinity, delay: index * 0.14 }
            }
          />
        ))}
      </div>
    </div>
  );
}
