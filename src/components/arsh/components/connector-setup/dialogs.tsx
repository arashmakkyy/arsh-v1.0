import * as Dialog from "@radix-ui/react-dialog";
import { Check, Link2, LoaderCircle, X } from "lucide-react";
import { ConnectorMark } from "./marks";
import { actionButton, ghostButton, secondaryButton } from "./row";
import { fillAssistant, formatCount } from "./simulate";
import type { Connector, RowState } from "./types";

const overlayClass =
  "fixed inset-0 z-50 bg-[color-mix(in_oklab,var(--foreground)_28%,transparent)] data-[state=open]:animate-none";
const contentClass =
  "fixed start-1/2 top-1/2 z-50 w-[400px] max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-[24px] bg-surface p-[21px] shadow-[var(--shadow-floating)] outline-none rtl:translate-x-1/2";

function CloseButton() {
  return (
    <Dialog.Close
      className={`${ghostButton} absolute end-3 top-3 size-8 px-0`}
      aria-label="Close"
    >
      <X className="size-4" strokeWidth={1.5} aria-hidden="true" />
    </Dialog.Close>
  );
}

interface AuthorizeProps {
  connector: Connector;
  state: RowState;
  assistantName: string;
  onContinue: () => void;
  onCancel: () => void;
}

export function AuthorizeDialog({
  connector,
  state,
  assistantName,
  onContinue,
  onCancel,
}: AuthorizeProps) {
  const busy = state.phase === "authorizing" || state.phase === "syncing";
  const total = connector.sync?.count ?? 0;
  const progress =
    state.phase === "syncing" && total > 0
      ? Math.min(1, state.synced / total)
      : state.phase === "authorizing"
        ? 0.12
        : state.phase === "connected"
          ? 1
          : 0;
  const note =
    state.phase === "authorizing" ? (
      "Authorizing"
    ) : state.phase === "syncing" ? (
      <span className="tabular-nums">
        Syncing {formatCount(state.synced)} {connector.sync?.noun}
      </span>
    ) : state.phase === "error" ? (
      <span className="text-[var(--danger)]">{state.error}</span>
    ) : (
      "Disconnect anytime"
    );

  return (
    <Dialog.Portal>
      <Dialog.Overlay className={overlayClass} />
      <Dialog.Content
        className={contentClass}
        aria-describedby={undefined}
        onOpenAutoFocus={(event) => event.preventDefault()}
        onEscapeKeyDown={(event) => {
          event.preventDefault();
          onCancel();
        }}
      >
        <Dialog.Title className="pe-10 text-[15px] leading-[21.75px] font-medium text-foreground">
          Connect {connector.name}
        </Dialog.Title>
        {(connector.host ?? connector.account) && (
          <p className="mt-0.5 truncate text-[13px] leading-[18.85px] text-secondary">
            {connector.host ?? connector.account}
          </p>
        )}
        <CloseButton />

        <div className="mt-5 flex items-center gap-3" aria-hidden="true">
          <span className="flex size-11 flex-none items-center justify-center rounded-[12px] border border-border-subtle">
            <ConnectorMark mark={connector.mark} size={22} />
          </span>
          <span className="relative h-[2px] flex-1 rounded-full bg-border-subtle">
            <span
              className="absolute inset-y-0 start-0 rounded-full bg-accent transition-[width] duration-150 ease-linear"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </span>
          <span className="flex size-11 flex-none items-center justify-center rounded-[12px] border border-border-subtle text-secondary">
            <Link2 className="size-[18px]" strokeWidth={1.5} />
          </span>
        </div>

        <p className="mt-5 text-xs leading-[17.4px] text-muted">
          {assistantName} will be able to
        </p>
        <ul className="mt-2 space-y-1.5">
          {(connector.scopes ?? []).map((scope) => (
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

        <div className="mt-6 flex items-center gap-2">
          <span className="me-auto min-w-0 truncate text-xs leading-[17.4px] text-muted">
            {note}
          </span>
          <button type="button" className={`${ghostButton} px-3`} onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className={`${actionButton} min-w-[84px] bg-accent px-4 text-[var(--control-thumb)] hover:opacity-90`}
            disabled={busy}
            onClick={onContinue}
          >
            {busy ? (
              <LoaderCircle className="size-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />
            ) : state.phase === "error" ? (
              "Try again"
            ) : (
              "Continue"
            )}
          </button>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  );
}

interface DisconnectProps {
  connector: Connector;
  state: RowState;
  assistantName: string;
  busy: boolean;
  onKeep: () => void;
  onConfirm: () => void;
}

export function DisconnectDialog({
  connector,
  state,
  assistantName,
  busy,
  onKeep,
  onConfirm,
}: DisconnectProps) {
  const account = state.account ?? connector.account ?? connector.host;
  return (
    <Dialog.Portal>
      <Dialog.Overlay className={overlayClass} />
      <Dialog.Content
        className={contentClass}
        aria-describedby={undefined}
        onEscapeKeyDown={(event) => {
          event.preventDefault();
          onKeep();
        }}
      >
        <Dialog.Title className="pe-10 text-[15px] leading-[21.75px] font-medium text-foreground">
          Disconnect {connector.name}?
        </Dialog.Title>
        <p className="mt-0.5 text-[13px] leading-[18.85px] text-secondary">
          {assistantName} loses access{account ? ` to ${account}` : ""}.
        </p>
        <CloseButton />
        <div className="mt-6 flex items-center justify-end gap-2">
          <button type="button" className={secondaryButton} onClick={onKeep} disabled={busy}>
            Keep
          </button>
          <button
            type="button"
            className={`${secondaryButton} text-[var(--danger)]`}
            onClick={onConfirm}
            disabled={busy}
            autoFocus
          >
            {busy ? (
              <LoaderCircle className="size-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              "Disconnect"
            )}
          </button>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  );
}
