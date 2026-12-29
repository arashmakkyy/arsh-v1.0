import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, Check, ChevronDown } from "lucide-react";
import { pickTransition } from "../../lib/motion-tokens";
import { ConnectorMark } from "./marks";
import { fillAssistant, formatCount } from "./simulate";
import type { Connector, RowState } from "./types";

export const actionButton =
  "inline-flex h-8 flex-none items-center justify-center gap-1.5 rounded-[13px] text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50";
export const secondaryButton = `${actionButton} border border-border-subtle bg-surface px-3 text-foreground hover:bg-surface-muted`;
export const ghostButton = `${actionButton} px-2.5 text-secondary hover:bg-surface-muted`;

interface RowProps {
  connector: Connector;
  state: RowState;
  assistantName: string;
  expanded: boolean;
  onConnect: () => void;
  onCancel: () => void;
  onToggleDetails: () => void;
  onDisconnect: () => void;
}

export function ConnectorRow({
  connector,
  state,
  assistantName,
  expanded,
  onConnect,
  onCancel,
  onToggleDetails,
  onDisconnect,
}: RowProps) {
  const reduced = useReducedMotion();
  const busy = state.phase === "authorizing" || state.phase === "syncing";
  const total = connector.sync?.count ?? 0;
  const progress =
    state.phase === "syncing" && total > 0
      ? Math.min(1, state.synced / total)
      : state.phase === "authorizing"
        ? 0.12
        : 0;
  const scopes = state.scopes ?? connector.scopes ?? [];
  const detailsId = `connector-details-${connector.id}`;

  const status =
    state.phase === "connected" ? (
      <bdi className="flex min-w-0 items-center gap-1">
        <span className="truncate">{state.account ?? connector.account ?? connector.host}</span>
        {total > 0 && (
          <span className="flex-none tabular-nums max-sm:hidden">
            · {formatCount(state.synced || total)} {connector.sync?.noun}
          </span>
        )}
      </bdi>
    ) : state.phase === "authorizing" ? (
      <bdi className="truncate">Authorizing…</bdi>
    ) : state.phase === "syncing" ? (
      <bdi className="truncate tabular-nums">
        Syncing{" "}
        <span
          className="inline-block text-end"
          style={{ minWidth: `${String(formatCount(total)).length}ch` }}
        >
          {formatCount(state.synced)}
        </span>{" "}
        {connector.sync?.noun}
      </bdi>
    ) : state.phase === "error" ? (
      <bdi className="flex min-w-0 items-center gap-1 text-[var(--danger)]">
        <AlertCircle className="size-3.5 flex-none" strokeWidth={1.5} aria-hidden="true" />
        <span className="truncate">{state.error}</span>
      </bdi>
    ) : (
      <bdi className="truncate">{connector.description}</bdi>
    );

  return (
    <li
      className={`relative overflow-hidden rounded-[14px] transition-colors ${
        expanded || busy ? "bg-surface-muted/70" : ""
      }`}
    >
      <div className="flex min-h-[60px] items-center gap-3 px-3 py-2.5">
        <ConnectorMark mark={connector.mark} size={20} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] leading-5 font-medium text-foreground">
            {connector.name}
          </span>
          <span className="flex items-center gap-1 text-xs leading-[18px] text-muted">
            {status}
          </span>
        </span>
        {state.phase === "connected" ? (
          <button
            type="button"
            className={ghostButton}
            aria-expanded={expanded}
            aria-controls={detailsId}
            aria-label={`Connected ${connector.name} details`}
            onClick={onToggleDetails}
          >
            <Check
              className="size-3.5 text-[var(--success)]"
              strokeWidth={2}
              aria-hidden="true"
            />
            <span className="max-sm:hidden">Connected</span>
            <ChevronDown
              className={`size-3.5 transition-transform ${expanded ? "rotate-180" : ""}`}
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </button>
        ) : busy ? (
          <button type="button" className={ghostButton} onClick={onCancel}>
            Cancel
          </button>
        ) : state.phase === "error" ? (
          <button type="button" className={secondaryButton} onClick={onConnect}>
            Retry
          </button>
        ) : (
          <button
            type="button"
            className={`${secondaryButton} min-w-20`}
            aria-label={`Connect ${connector.name}`}
            onClick={onConnect}
          >
            Connect
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {expanded && state.phase === "connected" && (
          <motion.div
            id={detailsId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={pickTransition(reduced, {
              type: "spring",
              visualDuration: 0.24,
              bounce: 0,
            })}
            className="overflow-hidden"
          >
            <div className="ps-11 pe-3 pb-3">
              <p className="text-xs leading-[18px] text-muted">{assistantName} can</p>
              <ul className="mt-1 space-y-1">
                {scopes.map((scope) => (
                  <li
                    key={scope}
                    className="flex items-start gap-2 text-[13px] leading-5 text-secondary"
                  >
                    <Check
                      className="mt-[3px] size-3.5 flex-none text-[var(--success)]"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span>{fillAssistant(scope, assistantName)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-border-subtle pt-2.5">
                <span className="truncate text-xs leading-[18px] text-muted">
                  {state.syncedLabel ?? "Synced just now"}
                </span>
                <button type="button" className={secondaryButton} onClick={onDisconnect}>
                  Disconnect
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {busy && (
        <span className="absolute inset-x-3 bottom-0 h-[2px] rounded-full bg-border-subtle" aria-hidden="true">
          <span
            className="block h-full rounded-full bg-accent transition-[width] duration-150 ease-linear"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </span>
      )}
    </li>
  );
}

