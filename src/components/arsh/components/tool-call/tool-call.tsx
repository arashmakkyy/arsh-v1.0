import { ChevronDown, RotateCcw } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ToolMark, toolName } from "./marks";
import { ActionButton, StatusIcon } from "./parts";
import { ToolCallPanel } from "./panel";
import { sampleGithubCall } from "./defaults";
import {
  DEFAULT_LABELS,
  deriveSummary,
  formatDuration,
  type ToolCallData,
  type ToolCallLabels,
  type ToolCallStatus,
} from "./types";

export interface ToolCallProps extends Partial<ToolCallData> {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onApprove?: () => void;
  onDeny?: () => void;
  onRetry?: () => void;
  renderOutput?: (call: ToolCallData) => ReactNode | undefined;
  labels?: Partial<ToolCallLabels>;
  className?: string;
  style?: CSSProperties;
}

export function ToolCall(props: ToolCallProps) {
  const {
    defaultOpen = false,
    open: openProp,
    onOpenChange,
    onApprove,
    onDeny,
    onRetry,
    renderOutput,
    labels: labelOverrides,
    className,
    style,
    ...data
  } = props;
  const call: ToolCallData = { ...sampleGithubCall, ...data } as ToolCallData;
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const reduced = useReducedMotion() ?? false;
  const panelId = useId();

  const [openState, setOpenState] = useState(defaultOpen);
  const open = openProp ?? openState;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOpenState(next);
    onOpenChange?.(next);
  };

  // Local simulation when no handler is wired (previews only).
  const [simStatus, setSimStatus] = useState<ToolCallStatus | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => setSimStatus(null), [call.status]);
  const status = simStatus ?? call.status;

  const simulate = (done: ToolCallStatus) => {
    setSimStatus("running");
    setAnnouncement(labels.simulated);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSimStatus(done), 900);
  };
  const approve = () => (onApprove ? onApprove() : simulate("success"));
  const deny = () => (onDeny ? onDeny() : setSimStatus("denied"));
  const retry = () => (onRetry ? onRetry() : simulate("success"));

  const title = call.titles?.[status] ?? call.title;
  const summary = status === "success" ? deriveSummary(call) : undefined;
  const name = toolName(call.tool);
  const statusText =
    status === "running"
      ? labels.running
      : status === "success"
        ? [labels.done, summary, call.durationMs !== undefined && formatDuration(call.durationMs)]
            .filter(Boolean)
            .join(", ")
        : status === "error"
          ? `${labels.failed}${call.message ? `: ${call.message}` : ""}`
          : status === "approval"
            ? labels.needsApproval
            : labels.denied;

  const prevStatus = useRef(status);
  useEffect(() => {
    if (prevStatus.current !== status) {
      prevStatus.current = status;
      setAnnouncement(`${name}: ${title}. ${statusText}`);
    }
  }, [status, name, title, statusText]);

  const hasMessage = (status === "error" || status === "approval" || status === "denied") && call.message;
  const customOutput = status === "success" ? renderOutput?.(call) : undefined;

  return (
    <div
      className={`@container relative rounded-2xl text-[13px] ${className ?? ""}`}
      style={{
        ...style,
        ...(status === "approval"
          ? {
              background: "color-mix(in oklab, var(--accent) 5%, var(--surface))",
              boxShadow:
                "inset 0 0 0 1px color-mix(in oklab, var(--accent) 55%, transparent)",
            }
          : undefined),
      }}
    >
      <div
        className={
          "relative flex flex-wrap items-center gap-x-2 px-2.5 " +
          (hasMessage ? "min-h-[58px] py-2.5" : "min-h-[42px] py-1")
        }
      >
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={`${name}: ${title} ${statusText}`}
          onClick={() => setOpen(!open)}
          className="absolute inset-0 cursor-pointer rounded-2xl focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none focus-visible:ring-inset"
        />
        <span className={hasMessage ? "self-start pt-[2px]" : ""}>
          <ToolMark tool={call.tool} size={16} />
        </span>
        <span className="min-w-0 flex-1">
          <span
            className={
              "block truncate leading-5 " +
              (status === "denied" ? "text-secondary" : "text-foreground")
            }
          >
            <span className="sr-only">{name}: </span>
            {status === "running" && !reduced ? (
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
                <bdi>{title}</bdi>
              </motion.span>
            ) : (
              <bdi>{title}</bdi>
            )}
          </span>
          {hasMessage && (
            <span className="block truncate text-[12px] leading-4 text-secondary @max-[440px]:w-[calc(100%+44px)]">
              <bdi>{call.message}</bdi>
            </span>
          )}
        </span>

        {(status === "approval" || status === "error") && (
          <span className="flex items-center gap-2 @max-[440px]:order-3 @max-[440px]:basis-full @max-[440px]:ps-[24px] @max-[440px]:pt-2">
            {status === "approval" ? (
              <>
                <ActionButton
                  label={labels.deny}
                  ariaLabel={`${labels.deny}: ${title}`}
                  onClick={deny}
                />
                <ActionButton
                  label={labels.allow}
                  ariaLabel={`${labels.allow}: ${title}`}
                  primary
                  onClick={approve}
                />
              </>
            ) : (
              <ActionButton
                label={labels.retry}
                ariaLabel={`${labels.retry}: ${title}`}
                icon={<RotateCcw size={14} strokeWidth={1.5} aria-hidden />}
                onClick={retry}
              />
            )}
          </span>
        )}

        {status === "success" && (summary || call.durationMs !== undefined) && (
          <span className="flex items-center gap-[5px] text-[12px] leading-[17.4px] whitespace-nowrap text-muted tabular-nums @max-[440px]:hidden">
            {summary && <bdi>{summary}</bdi>}
            {summary && call.durationMs !== undefined && <span aria-hidden>·</span>}
            {call.durationMs !== undefined && (
              <span dir="ltr">{formatDuration(call.durationMs)}</span>
            )}
          </span>
        )}
        <span className={"flex shrink-0 " + (hasMessage ? "@max-[440px]:mt-[3px] @max-[440px]:self-start" : "")}>
          <StatusIcon status={status} reduced={reduced} />
        </span>
        <ChevronDown
          size={16}
          strokeWidth={1.5}
          aria-hidden
          className={
            "shrink-0 text-muted transition-transform duration-200 " + (hasMessage ? "@max-[440px]:mt-[3px] @max-[440px]:self-start " : "") +
            (open ? "rotate-180" : "")
          }
        />
      </div>

      <ToolCallPanel
        call={call}
        status={status}
        open={open}
        panelId={panelId}
        labels={labels}
        reduced={reduced}
        customOutput={customOutput}
        announce={setAnnouncement}
      />
      <span className="sr-only" role="status" aria-live="polite">
        {announcement}
      </span>
    </div>
  );
}
