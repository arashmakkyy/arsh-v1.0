import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  ModelMark,
  StatusIcon,
  ToolIcon,
  dangerText,
  formatSeconds,
  formatTokens,
  mutedText,
  successText,
} from "./parts";
import { motionTokens } from "./motion";
import type { Lane as LaneState } from "./use-orchestrator";

const ordinals = ["next in line", "2nd in line", "3rd in line", "4th in line"];

export function activityLabel(lane: LaneState, queueIndex: number, now: number) {
  switch (lane.status) {
    case "waiting":
      return "Waiting";
    case "planned":
      return "Planned";
    case "queued":
      return `Queued, ${ordinals[Math.min(queueIndex, 3)]}`;
    case "starting":
      return "Starting";
    case "tool":
      return lane.target ? `${lane.tool} · ${lane.target}` : (lane.tool ?? "");
    case "failed": {
      const left = Math.max(
        0,
        Math.ceil(((lane.retryEndsAt ?? now) - now) / 1000),
      );
      return `Failed, retrying in ${left}s`;
    }
    case "returned":
      return `Returned after ${lane.toolCount} tool calls`;
    case "gaveup":
      return "Gave up";
    case "stopped":
      return "Stopped";
  }
}

export function LaneCard({
  lane,
  queueIndex,
  now,
  open,
  onToggle,
  reduced,
}: {
  lane: LaneState;
  queueIndex: number;
  now: number;
  open: boolean;
  onToggle: () => void;
  reduced: boolean;
}) {
  const elapsed =
    lane.startedAt === null
      ? 0
      : (lane.endedAt ?? now) - lane.startedAt;
  const label = activityLabel(lane, queueIndex, now);
  const output =
    lane.output || lane.subtask.instruction || lane.subtask.title;
  const running = lane.status === "tool" || lane.status === "starting";
  const tone =
    lane.status === "returned"
      ? successText
      : lane.status === "failed" || lane.status === "gaveup"
        ? dangerText
        : "text-secondary";
  const panelId = `orchestrator-lane-${lane.subtask.id}`;
  return (
    <div
      data-lane={lane.subtask.id}
      className={`min-w-0 rounded-lg border bg-surface ${
        lane.status === "failed"
          ? "border-[color-mix(in_oklab,var(--danger)_45%,transparent)]"
          : "border-border-subtle"
      }`}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`${lane.subtask.title}, ${lane.worker.name}, ${label}`}
        onClick={onToggle}
        className="block w-full rounded-lg px-3.5 pb-2.5 pt-[11px] text-start outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/40"
      >
        <span className="flex h-[18px] items-center gap-2 text-xs leading-[18px] text-secondary">
          <ModelMark name={lane.worker.name} mark={lane.worker.mark} />
          <bdi dir="ltr" className="min-w-0 flex-1 truncate">
            {lane.worker.name}
          </bdi>
          <span className={`tabular-nums ${mutedText}`} dir="ltr">
            {formatSeconds(elapsed)}
          </span>
        </span>
        <span className="mt-1 block h-5 truncate text-[13px] font-medium leading-5 text-foreground">
          <bdi dir="auto">{lane.subtask.title}</bdi>
        </span>
        <span
          className={`mt-[3px] flex h-[18px] items-center gap-1.5 text-xs leading-[18px] ${tone}`}
        >
          <StatusIcon status={lane.status} tool={lane.tool} />
          <bdi dir="ltr" className="min-w-0 truncate">
            {label}
          </bdi>
        </span>
        <span
          className={`mt-[3px] flex h-[18px] overflow-hidden text-xs leading-[18px] ${
            lane.status === "failed" ? dangerText : "text-secondary"
          } ${running ? "justify-end [mask-image:linear-gradient(to_right,transparent,black_28px)]" : ""}`}
        >
          <bdi
            dir="ltr"
            className={`whitespace-nowrap ${running ? "min-w-full" : "min-w-0 truncate"}`}
          >
            {output}
          </bdi>
        </span>
        <span
          className={`mt-[3px] flex h-[18px] items-center gap-1.5 text-xs leading-[18px] tabular-nums ${mutedText}`}
        >
          <bdi dir="ltr">
            {formatTokens(lane.tokens)} tokens
          </bdi>
          <span aria-hidden className="size-0.5 rounded-full bg-current" />
          <bdi dir="ltr">${lane.cost.toFixed(3)}</bdi>
          <ChevronDown
            size={14}
            aria-hidden
            className={`ms-auto transition-transform ${open ? "rotate-180" : ""}`}
          />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={reduced ? { duration: 0 } : motionTokens.spring.gentle}
            className="overflow-hidden"
          >
            <ol className="space-y-2 px-3.5 pb-3 pt-1">
              {lane.log.length === 0 && (
                <li className="text-xs leading-[18px] text-secondary">
                  No tool calls yet.
                </li>
              )}
              {lane.log.map((row, i) => (
                <li key={i} className="flex gap-2 text-xs leading-[18px]">
                  <span className="mt-0.5 shrink-0 text-secondary">
                    <ToolIcon tool={row.icon} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block truncate ${
                        row.detailTone === "success"
                          ? successText
                          : "text-foreground"
                      }`}
                    >
                      <bdi dir="ltr">
                        {row.title}
                        {row.target && (
                          <span className={mutedText}> {row.target}</span>
                        )}
                      </bdi>
                    </span>
                    {row.detail && (
                      <span
                        className={`block ${
                          row.detailTone === "danger"
                            ? dangerText
                            : row.detailTone === "success"
                              ? "text-secondary"
                              : "text-secondary"
                        }`}
                      >
                        <bdi dir="auto">{row.detail}</bdi>
                      </span>
                    )}
                  </span>
                  {row.timeMs !== undefined && (
                    <span className={`shrink-0 tabular-nums ${mutedText}`} dir="ltr">
                      {formatSeconds(row.timeMs)}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
