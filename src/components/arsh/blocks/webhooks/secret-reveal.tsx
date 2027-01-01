import { motion, useReducedMotion } from "motion/react";
import { TriangleAlert } from "lucide-react";
import { motionTokens, pickTransition } from "./motion";
import { CopyButton } from "./parts";
import type { WebhooksLabels } from "./types";

export function SecretReveal({
  labels,
  secret,
  onDone,
}: {
  labels: WebhooksLabels;
  secret: string;
  onDone: () => void;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      key="reveal"
      initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
      transition={pickTransition(reduced, motionTokens.spring.smooth)}
      className="overflow-hidden"
    >
      <div className="grid gap-4 px-3.5 pt-1 pb-3.5">
        <div className="grid gap-2">
          <span className="block text-[13px] leading-[18.85px] font-medium text-foreground">
            {labels.signingSecret}
          </span>
          <div className="flex h-12 items-center gap-3 rounded-xl border border-[color-mix(in_oklab,var(--accent)_45%,transparent)] bg-surface py-1.5 ps-3.5 pe-1.5">
            <code
              dir="ltr"
              className="min-w-0 flex-1 truncate text-start font-mono text-[13px] leading-[19.5px] text-foreground"
            >
              {secret}
            </code>
            <CopyButton text={secret} labels={labels} />
          </div>
        </div>
        <p className="flex gap-2 text-secondary">
          <TriangleAlert aria-hidden="true" className="mt-px size-4 shrink-0" />
          <span>{labels.secretNote}</span>
        </p>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onDone}
            className="h-[38px] cursor-pointer rounded-[14px] border border-accent bg-accent px-4 text-[13px] leading-[18.85px] font-medium text-accent-foreground transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {labels.done}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
