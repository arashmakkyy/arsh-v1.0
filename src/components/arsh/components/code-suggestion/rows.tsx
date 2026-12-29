import { useEffect, useRef, useState, type RefObject } from "react";
import { motion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { HighlightedLine } from "./highlight";

export type RowKind = "context" | "added" | "removed";

const TINT: Record<RowKind, { row: string; gutter: string }> = {
  context: { row: "transparent", gutter: "transparent" },
  added: {
    row: "color-mix(in oklab, var(--success) 7%, transparent)",
    gutter: "color-mix(in oklab, var(--success) 12%, transparent)",
  },
  removed: {
    row: "color-mix(in oklab, var(--danger) 6%, transparent)",
    gutter: "color-mix(in oklab, var(--danger) 11%, transparent)",
  },
};

export function LineRow({
  kind,
  number,
  text,
  signLabel,
  settled = false,
  reduced,
}: {
  kind: RowKind;
  number: number | null;
  text: string;
  signLabel?: string;
  settled?: boolean;
  reduced: boolean | null;
}) {
  const tint = settled ? TINT.context : TINT[kind];
  const sign = kind === "added" ? "+" : kind === "removed" ? "−" : "";
  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={pickTransition(reduced, { duration: 0.12, ease: motionTokens.ease.enter })}
      className="flex min-h-5 min-w-max items-stretch overflow-hidden font-mono text-[12px] leading-5 @max-[440px]:min-w-0"
      style={{ backgroundColor: tint.row, transition: "background-color 260ms ease" }}
    >
      <span
        aria-hidden="true"
        className="sticky start-0 z-[1] flex w-[58px] flex-none items-center justify-end gap-2 pe-3 text-[11px] text-muted max-[440px]:w-[44px]"
        style={{ backgroundColor: tint.gutter, transition: "background-color 260ms ease" }}
      >
        <span className="tabular-nums">{number ?? ""}</span>
        <span
          className="w-2 text-center"
          style={{
            color:
              kind === "added"
                ? "var(--success)"
                : kind === "removed"
                  ? "var(--danger)"
                  : undefined,
            opacity: settled ? 0 : 1,
            transition: "opacity 260ms ease",
          }}
        >
          {sign}
        </span>
      </span>
      <span className="whitespace-pre pe-5 text-foreground @max-[440px]:min-w-0 @max-[440px]:whitespace-pre-wrap @max-[440px]:break-all">
        {signLabel ? <span className="sr-only">{signLabel} </span> : null}
        <HighlightedLine text={text} muted={kind === "removed" && !settled} />
      </span>
    </motion.div>
  );
}

const BTN =
  "inline-flex h-8 flex-none items-center justify-center rounded-[13px] px-[11px] text-[12px] font-medium leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function ReviewBar({
  summary,
  acceptLabel,
  rejectLabel,
  onAccept,
  onReject,
  reduced,
  acceptRef,
  scrollRootRef,
}: {
  summary?: string;
  acceptLabel: string;
  rejectLabel: string;
  onAccept: () => void;
  onReject: () => void;
  reduced: boolean | null;
  acceptRef?: (el: HTMLButtonElement | null) => void;
  scrollRootRef?: RefObject<HTMLDivElement | null>;
}) {
  // Bars clipped by the code area's max-height stay out of tab order and
  // the a11y tree until scrolled into view.
  const barRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(!!entry?.isIntersecting),
      { root: scrollRootRef?.current ?? null, threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [scrollRootRef]);
  return (
    <motion.div
      ref={barRef}
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 40, opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={pickTransition(reduced, motionTokens.spring.smooth)}
      className="sticky start-0 z-[2] flex items-center gap-2 overflow-hidden bg-surface pe-2 ps-[58px] max-[440px]:ps-[44px]"
      style={{ width: "min(100cqw, 100%)", visibility: inView ? undefined : "hidden" }}
    >
      <span className="min-w-0 flex-1 truncate text-[12px] text-secondary max-[440px]:hidden">
        {summary}
      </span>
      <span className="flex-1 min-[441px]:hidden" />
      <button
        type="button"
        aria-label={rejectLabel}
        onClick={onReject}
        className={`${BTN} text-secondary hover:bg-surface-muted hover:text-foreground`}
      >
        {rejectLabel.split(" ")[0]}
      </button>
      <button
        type="button"
        ref={acceptRef}
        aria-label={acceptLabel}
        onClick={onAccept}
        className={`${BTN} bg-accent text-accent-foreground hover:bg-accent-strong`}
      >
        {acceptLabel.split(" ")[0]}
      </button>
    </motion.div>
  );
}
