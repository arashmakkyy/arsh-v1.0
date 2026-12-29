import * as Popover from "@radix-ui/react-popover";
import { Check, CheckCheck, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode, RefObject } from "react";
import { fill } from "./labels";
import { ProviderMark, RiskPill, RollingNumber, ToolMark, tonePillStyle } from "./marks";
import type { AgentApprovalsLabels, ApprovalRequest, ApprovalRule } from "./types";

export function QueueRow({
  request,
  labels,
  covered,
  onFocus,
}: {
  request: ApprovalRequest;
  labels: AgentApprovalsLabels;
  covered: boolean;
  onFocus: () => void;
}) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 44 }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="overflow-hidden"
    >
      <button
        type="button"
        onClick={onFocus}
        aria-label={`${request.agent.name}: ${request.summary}. ${labels[request.risk]} ${labels.risk}`}
        className="flex h-11 w-full items-center gap-2 rounded-2xl px-3 text-start transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent"
      >
        <span className="flex shrink-0 items-center gap-1.5 max-[440px]:hidden">
          <ProviderMark provider={request.agent.provider} size={15} />
        </span>
        <ToolMark brand={request.tool.brand} size={15} />
        <span className="min-w-0 truncate text-[13px] text-foreground">
          <bdi dir="auto">{request.summary}</bdi>
        </span>
        <span className="shrink-0 text-[13px] text-muted max-[540px]:hidden">
          <bdi dir="auto">{request.agent.name}</bdi>
        </span>
        <span className="ms-auto shrink-0">
          {covered ? (
            <span
              className="inline-flex h-[22px] items-center gap-1 rounded-full border px-2 text-xs font-medium leading-4"
              style={tonePillStyle("var(--success)")}
            >
              <Check size={13} aria-hidden />
              {labels.allowedByRule}
            </span>
          ) : (
            <RiskPill risk={request.risk} labels={labels} withWord={false} />
          )}
        </span>
      </button>
    </motion.li>
  );
}

export function RulesPopover({
  rules,
  labels,
  workspace,
  triggerRef,
  wash,
  onRemove,
}: {
  rules: ApprovalRule[];
  labels: AgentApprovalsLabels;
  workspace: string;
  triggerRef: RefObject<HTMLButtonElement | null>;
  wash: boolean;
  onRemove: (rule: ApprovalRule) => void;
}) {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          ref={triggerRef}
          type="button"
          className={`relative flex h-8 items-center gap-1.5 overflow-hidden rounded-[13px] px-3 text-[13px] font-medium text-secondary transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent ${
            wash ? "bg-[color-mix(in_oklab,var(--accent)_14%,var(--surface))]" : ""
          }`}
        >
          {labels.rules}
          <span className="text-muted" aria-hidden>
            ·
          </span>
          <RollingNumber value={rules.length} height={19} />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={6}
          className="z-50 w-[300px] max-w-[calc(100vw-32px)] rounded-2xl border border-border bg-surface-raised p-2 shadow-[var(--shadow-floating)]"
        >
          <p className="px-2 pb-1 pt-1.5 text-xs text-muted">{labels.alwaysAllowed}</p>
          {rules.length === 0 ? (
            <p className="px-2 py-2 text-[13px] text-muted">—</p>
          ) : (
            <ul>
              <AnimatePresence initial={false}>
                {rules.map((rule) => (
                  <motion.li
                    key={rule.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-2.5 overflow-hidden rounded-[10px] px-2 py-2"
                  >
                    <ToolMark brand={rule.tool.brand} size={16} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium text-foreground">
                        <bdi dir="auto">{rule.tool.action}</bdi>
                      </span>
                      <span className="block truncate text-xs text-muted">
                        <bdi dir="auto">
                          {rule.scope === "agent" && rule.agent
                            ? `${rule.agent.name} ${labels.only}`
                            : fill(labels.anyAgentIn, { workspace })}
                        </bdi>
                      </span>
                    </span>
                    <button
                      type="button"
                      aria-label={`${labels.removeRule}: ${rule.tool.action}`}
                      onClick={() => onRemove(rule)}
                      className="shrink-0 rounded-full p-1 text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      <X size={14} aria-hidden />
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function EmptyState({
  labels,
  action,
}: {
  labels: AgentApprovalsLabels;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <CheckCheck size={20} className="text-success" aria-hidden />
      <p className="mt-3 font-display text-[15px] font-medium text-foreground">{labels.allCaughtUp}</p>
      <p className="mt-1.5 max-w-[320px] text-[13px] leading-[18.85px] text-secondary">{labels.emptyBody}</p>
      {action}
    </div>
  );
}

