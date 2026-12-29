import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { MarkStack } from "./marks";
import { sampleToolCalls } from "./defaults";
import { ToolCall } from "./tool-call";
import {
  DEFAULT_LABELS,
  fill,
  formatDuration,
  type ToolCallData,
  type ToolCallLabels,
} from "./types";

export interface ToolCallGroupProps {
  calls?: ToolCallData[];
  active?: boolean;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  autoCollapse?: boolean;
  onApprove?: (call: ToolCallData) => void;
  onDeny?: (call: ToolCallData) => void;
  onRetry?: (call: ToolCallData) => void;
  renderOutput?: (call: ToolCallData) => ReactNode | undefined;
  labels?: Partial<ToolCallLabels>;
  className?: string;
  style?: CSSProperties;
}

export function ToolCallGroup({
  calls = sampleToolCalls,
  active,
  defaultOpen,
  open: openProp,
  onOpenChange,
  autoCollapse = true,
  onApprove,
  onDeny,
  onRetry,
  renderOutput,
  labels: labelOverrides,
  className,
  style,
}: ToolCallGroupProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const reduced = useReducedMotion() ?? false;
  const listId = useId();

  const needsAttention = calls.some((c) => c.status === "approval" || c.status === "error");
  const anyRunning = calls.some((c) => c.status === "running");
  const isActive = active ?? anyRunning;
  const allFinished = calls.every((c) => c.status === "success" || c.status === "denied");
  const failed = calls.filter((c) => c.status === "error").length;
  const waiting = calls.some((c) => c.status === "approval");
  const totalMs = calls.reduce((sum, c) => sum + (c.durationMs ?? 0), 0);

  const [openState, setOpenState] = useState(
    () => defaultOpen ?? (anyRunning || needsAttention || isActive),
  );
  const open = openProp ?? openState;
  const touched = useRef(false);
  const setOpen = (next: boolean, byUser = true) => {
    if (byUser) touched.current = true;
    if (openProp === undefined) setOpenState(next);
    onOpenChange?.(next);
  };

  // A call that needs a decision opens a closed group on its own.
  const prevAttention = useRef(needsAttention);
  useEffect(() => {
    if (needsAttention && !prevAttention.current && openProp === undefined) {
      setOpenState(true);
    }
    prevAttention.current = needsAttention;
  }, [needsAttention, openProp]);

  // Fold away shortly after every call has finished, unless the person
  // has opened or closed the group or a row themselves.
  useEffect(() => {
    if (!autoCollapse || !allFinished || isActive || touched.current || !open) return;
    const t = window.setTimeout(() => {
      if (!touched.current) setOpen(false, false);
    }, 450);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoCollapse, allFinished, isActive, open]);

  const count = calls.length;
  const toolsWord = count === 1 ? labels.toolSingular : labels.toolPlural;
  const headerLabel = waiting
    ? labels.waitingApproval
    : fill(isActive ? labels.usingTools : labels.usedTools, { count, tools: toolsWord });

  return (
    <div
      className={`rounded-[20px] border border-border bg-surface text-[13px] ${className ?? ""}`}
      style={style}
    >
      <div className="p-1">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen(!open)}
          className="flex h-[42px] w-full cursor-pointer items-center gap-2 rounded-[14px] px-2.5 text-start transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
        >
          <MarkStack tools={calls.map((c) => c.tool)} />
          <span className="min-w-0 flex-1 truncate leading-[18.85px] text-secondary">
            {isActive && !waiting && !reduced ? (
              <motion.span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    "linear-gradient(90deg, var(--text-secondary) 35%, var(--foreground) 50%, var(--text-secondary) 65%)",
                  backgroundSize: "200% 100%",
                }}
                animate={{ backgroundPosition: ["120% 0", "-80% 0"] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
              >
                <bdi>{headerLabel}</bdi>
              </motion.span>
            ) : (
              <bdi>{headerLabel}</bdi>
            )}
          </span>
          {failed > 0 ? (
            <span
              className="shrink-0 text-[12px] leading-[17.4px] whitespace-nowrap"
              style={{
                color:
                  "light-dark(oklch(from var(--tone-rose) l c 25), oklch(from var(--tone-rose) calc(l + 0.14) c 25))",
              }}
            >
              <bdi>{fill(labels.failedCount, { count: failed })}</bdi>
            </span>
          ) : (
            allFinished &&
            totalMs > 0 && (
              <span dir="ltr" className="shrink-0 text-[12px] leading-[17.4px] text-muted tabular-nums">
                {formatDuration(totalMs)}
              </span>
            )
          )}
          <ChevronDown
            size={16}
            strokeWidth={1.5}
            aria-hidden
            className={
              "shrink-0 text-muted transition-transform duration-200 " + (open ? "rotate-180" : "")
            }
          />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={listId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
            className="overflow-hidden"
          >
            <div className="p-1 pt-0">
              <AnimatePresence initial={false}>
                {calls.map((call, i) => (
                  <motion.div
                    key={call.id}
                    initial={{ height: 0, opacity: 0, y: reduced ? 0 : 6 }}
                    animate={{ height: "auto", opacity: 1, y: 0 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{
                      ...pickTransition(reduced, motionTokens.spring.smooth),
                      delay: reduced ? 0 : Math.min(i, 8) * 0.02,
                    }}
                    className="overflow-hidden"
                  >
                    <ToolCall
                      {...call}
                      labels={labelOverrides}
                      onOpenChange={() => {
                        touched.current = true;
                      }}
                      onApprove={onApprove ? () => onApprove(call) : undefined}
                      onDeny={onDeny ? () => onDeny(call) : undefined}
                      onRetry={onRetry ? () => onRetry(call) : undefined}
                      renderOutput={renderOutput}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
