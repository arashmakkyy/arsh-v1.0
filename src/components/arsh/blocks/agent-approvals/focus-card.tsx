import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown, X } from "lucide-react";
import { ArgRow } from "./arg-row";
import { fill } from "./labels";
import { ProviderMark, RiskPill, ToolMark, relativeTime } from "./marks";
import type {
  AgentApprovalsLabels,
  ApprovalOutcome,
  ApprovalRequest,
} from "./types";

export type BusyState =
  | { stage: "sending" | "done"; outcome: ApprovalOutcome }
  | { stage: "error"; outcome: ApprovalOutcome; message: string }
  | null;

interface Props {
  request: ApprovalRequest;
  labels: AgentApprovalsLabels;
  workspace: string;
  now: number;
  values: Record<string, string>;
  busy: BusyState;
  simulated: boolean;
  onEdit: (key: string, value: string) => void;
  onRestore: (key: string) => void;
  onDecide: (outcome: "approved" | "denied") => void;
  onAlways: (scope: "agent" | "workspace") => void;
  onRetry: () => void;
}

function Title({ text }: { text: string }) {
  const parts = text.split(/`([^`]+)`/g);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <code key={i} className="font-mono text-[13.8px] font-medium">
            {part}
          </code>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export function FocusCard(props: Props) {
  const { request, labels, busy, simulated } = props;
  const outcomeLabel =
    busy?.outcome === "denied" ? labels.denied : busy?.outcome === "allowed" ? labels.allowedByRule : labels.approved;
  return (
    <div role="group" aria-label={request.title.replace(/`/g, "")}>
      <div className="flex h-[22px] items-center gap-2">
        <ProviderMark provider={request.agent.provider} />
        <span className="text-[13px] text-foreground">
          <bdi dir="auto">{request.agent.name}</bdi>
        </span>
        <span className="truncate text-[13px] text-muted max-[440px]:hidden">
          <bdi dir="auto">{request.agent.model}</bdi>
        </span>
        <span className="text-[13px] text-muted" aria-hidden>
          ·
        </span>
        <time className="text-[13px] text-muted" dateTime={request.requestedAt}>
          <bdi dir="ltr">{relativeTime(request.requestedAt, props.now)}</bdi>
        </time>
        <span className="ms-auto">
          <RiskPill risk={request.risk} labels={labels} />
        </span>
      </div>

      <h3 className="mt-2.5 flex items-center gap-2.5 font-display text-[15px] font-medium leading-[16.5px] text-foreground">
        <ToolMark brand={request.tool.brand} size={18} />
        <span>
          <Title text={request.title} />
          <span className="sr-only">, asked by {request.agent.name}</span>
        </span>
      </h3>
      <p className="mt-2 text-[13px] leading-[18.85px] text-secondary">
        <bdi dir="auto">{request.reason}</bdi>
      </p>

      <dl className="mt-4 rounded-lg bg-surface-muted p-1.5">
        {request.args.map((arg) => (
          <ArgRow
            key={arg.key}
            request={request}
            argKey={arg.key}
            labels={labels}
            value={props.values[arg.key] ?? arg.value}
            edited={(props.values[arg.key] ?? arg.value) !== arg.value}
            disabled={busy !== null}
            onEdit={props.onEdit}
            onRestore={props.onRestore}
          />
        ))}
      </dl>

      <div className="mt-[18px] flex h-8 items-center gap-2">
        {busy && busy.stage !== "error" ? (
          <p className="flex items-center gap-2 text-[13px] font-medium" role="status">
            {busy.outcome === "denied" ? (
              <X size={15} className="text-danger" aria-hidden />
            ) : (
              <Check size={15} className="text-success" aria-hidden />
            )}
            <span className={busy.stage === "sending" ? "animate-pulse motion-reduce:animate-none" : ""}>
              {outcomeLabel}
            </span>
            {simulated ? <span className="font-normal text-muted">{labels.simulated}</span> : null}
          </p>
        ) : busy?.stage === "error" ? (
          <>
            <p className="min-w-0 flex-1 truncate text-[13px] text-danger" role="alert" title={busy.message}>
              {labels.notSent} · <bdi dir="auto">{busy.message}</bdi>
            </p>
            <button
              type="button"
              onClick={() => props.onDecide("denied")}
              className="h-8 rounded-[13px] px-3 text-[13px] font-medium text-secondary transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent"
            >
              {labels.deny}
            </button>
            <button
              type="button"
              onClick={props.onRetry}
              className="h-8 rounded-[13px] px-3 text-[13px] font-medium text-white focus-visible:outline-2 focus-visible:outline-accent"
              style={{ backgroundColor: "oklch(from var(--accent) max(l, min(calc(l + 0.08), 0.63)) c h)" }}
            >
              {labels.retry}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => props.onDecide("denied")}
              className="h-8 rounded-[13px] px-3 text-[13px] font-medium text-secondary transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent"
            >
              {labels.deny}
            </button>
            <span className="ms-auto flex items-center gap-2">
              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button
                    type="button"
                    data-always-trigger
                    className="flex h-8 items-center gap-1.5 rounded-[13px] border border-border bg-surface px-2.5 text-[13px] font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    {labels.alwaysAllow}
                    <ChevronDown size={14} className="text-muted" aria-hidden />
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    align="end"
                    sideOffset={6}
                    className="z-50 min-w-[220px] rounded-2xl border border-border bg-surface-raised p-1.5 shadow-[var(--shadow-floating)]"
                  >
                    {(["agent", "workspace"] as const).map((scope) => (
                      <DropdownMenu.Item
                        key={scope}
                        onSelect={() => props.onAlways(scope)}
                        className="cursor-pointer rounded-[10px] px-2.5 py-2 text-[13px] text-foreground outline-none data-[highlighted]:bg-surface-muted"
                      >
                        <bdi dir="auto">
                          {scope === "agent"
                            ? fill(labels.forAgent, { agent: request.agent.name })
                            : fill(labels.forAnyAgent, { workspace: props.workspace })}
                        </bdi>
                      </DropdownMenu.Item>
                    ))}
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
              <button
                type="button"
                onClick={() => props.onDecide("approved")}
                className="flex h-8 items-center gap-2 rounded-[13px] px-3 text-[13px] font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-accent"
                style={{ backgroundColor: "oklch(from var(--accent) max(l, min(calc(l + 0.08), 0.63)) c h)" }}
              >
                {labels.approve}
                <kbd className="rounded-md border border-white/40 px-1 text-[11px] font-medium leading-4 max-[440px]:hidden">
                  Enter
                </kbd>
              </button>
            </span>
          </>
        )}
      </div>
    </div>
  );
}
