import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { AlertCircle, Check, Copy, LoaderCircle, Square } from "lucide-react";
import { ClaudeLogo } from "../../lib/brand-icons";
import { chunkText, reasoningPlainText } from "./parse";
import type { ReasoningLabels, ReasoningStatus, ReasoningStep } from "./types";

/** Accent lifted for dark surfaces so checks/chevrons stay vivid. */
export const ACCENT =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, 0.72) calc(c * 0.94) h))";

export function ClaudeMark({
  title = "Claude",
  mono = false,
}: {
  title?: string;
  mono?: boolean;
}) {
  return (
    <span
      role="img"
      aria-label={title}
      className={
        "inline-grid size-[18px] shrink-0 place-items-center " +
        (mono ? "text-foreground [&_path]:fill-current" : "")
      }
    >
      <ClaudeLogo size={18} />
    </span>
  );
}

export function ShimmerLabel({ text, paused }: { text: string; paused: boolean }) {
  const reduced = useReducedMotion();
  if (reduced) return <span className="text-foreground">{text}</span>;
  return (
    <motion.span
      className="bg-clip-text text-transparent"
      style={{
        backgroundImage:
          "linear-gradient(90deg, var(--foreground) 35%, var(--text-muted) 50%, var(--foreground) 65%)",
        backgroundSize: "200% 100%",
      }}
      animate={paused ? undefined : { backgroundPositionX: ["120%", "-20%"] }}
      transition={{ duration: 1.7, repeat: Infinity, ease: "linear" }}
    >
      {text}
    </motion.span>
  );
}

/** Two-line live preview anchored to the newest streamed line. */
export function LivePreview({ text, stepIndex, plain }: {
  text: string; stepIndex: number; plain?: boolean;
}) {
  const reduced = useReducedMotion();
  const innerRef = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState(0);

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const measure = () => setShift(Math.max(0, el.scrollHeight - 40));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [text]);

  return (
    <div aria-hidden="true" className={"mt-1 h-11 overflow-hidden pt-[2px] " + (plain ? "ps-[30px]" : "ps-[46px] pe-4")}>
      <motion.div
        ref={innerRef}
        className="text-[13px] leading-5 text-muted [text-wrap:pretty]"
        animate={{ y: -shift }}
        transition={
          reduced
            ? { duration: 0 }
            : { type: "spring", duration: 0.24, bounce: 0 }
        }
      >
        {chunkText(text).map((chunk, i) => (
          <motion.span
            key={`${stepIndex}-${i}`}
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.14 }}
          >
            {chunk}
          </motion.span>
        ))}
      </motion.div>
    </div>
  );
}

function StepIcon({
  status,
  isLast,
}: {
  status: ReasoningStatus;
  isLast: boolean;
}) {
  if (status === "error" && isLast) {
    return <AlertCircle size={14} style={{ color: ACCENT }} aria-hidden="true" />;
  }
  if (status === "thinking" && isLast) {
    return (
      <LoaderCircle
        size={14}
        className="animate-spin"
        style={{ color: ACCENT }}
        aria-hidden="true"
      />
    );
  }
  return <Check size={14} style={{ color: ACCENT }} aria-hidden="true" />;
}

export function StepsPanel({
  steps,
  status,
  error,
  labels,
  plain,
}: {
  steps: ReasoningStep[];
  status: ReasoningStatus;
  error?: string;
  labels: Required<ReasoningLabels>;
  plain: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(reasoningPlainText(steps));
    } catch {
      /* clipboard unavailable; still show the settled state */
    }
    setCopied(true);
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 1600);
  };

  const foot =
    status === "done"
      ? { icon: <Check size={14} className="text-success" aria-hidden="true" />, text: labels.done }
      : status === "stopped"
        ? {
            icon: <Square size={12} className="fill-current text-secondary" aria-hidden="true" />,
            text: labels.stopped,
          }
        : status === "error"
          ? {
              icon: <AlertCircle size={14} className="text-danger" aria-hidden="true" />,
              text: error ?? labels.interrupted,
            }
          : null;

  return (
    <div className={"pt-1 pb-4 " + (plain ? "" : "px-4")}>
      <ol className="flex flex-col gap-4">
        {steps.map((step, i) => (
          <li key={i} className="relative ps-[30px]">
            {i < steps.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute start-[9px] top-[22px] -bottom-[14px] w-px bg-border"
              />
            )}
            <span className="absolute start-0 top-px grid h-[18px] w-5 place-items-center rounded-full bg-surface">
              <StepIcon status={status} isLast={i === steps.length - 1} />
            </span>
            {step.title && (
              <h4 className="text-[13px] leading-[14.3px] font-medium text-foreground">
                <bdi>{step.title}</bdi>
              </h4>
            )}
            {step.text && (
              <p className="mt-[2px] text-[13px] leading-[19px] whitespace-pre-line text-secondary [text-wrap:pretty] [overflow-wrap:anywhere]">
                <bdi>{step.text}</bdi>
              </p>
            )}
          </li>
        ))}
      </ol>
      {foot && (
        <div className="mt-3 flex h-7 items-center gap-[10px]">
          <span className="grid w-5 shrink-0 place-items-center">{foot.icon}</span>
          <span className="min-w-0 flex-1 truncate text-xs leading-5 text-secondary">
            <bdi>{foot.text}</bdi>
          </span>
          <button
            type="button"
            onClick={copy}
            aria-label={labels.copy}
            className="grid h-8 w-6 shrink-0 cursor-pointer place-items-center rounded-[13px] text-muted transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
          >
            {copied ? (
              <Check size={16} className="text-success" aria-hidden="true" />
            ) : (
              <Copy size={16} aria-hidden="true" />
            )}
          </button>
          <span aria-live="polite" className="sr-only">
            {copied ? labels.copied : ""}
          </span>
        </div>
      )}
    </div>
  );
}
