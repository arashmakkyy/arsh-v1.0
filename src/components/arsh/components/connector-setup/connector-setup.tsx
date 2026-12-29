import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Search, X } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { AuthorizeDialog, DisconnectDialog } from "./dialogs";
import { ConnectorRow, ghostButton, secondaryButton } from "./row";
import { connectorSamples } from "./samples";
import type { ConnectorSetupProps } from "./types";
import { idleRow, useConnectorSetup } from "./use-connector-setup";

export function ConnectorSetup({
  connectors = connectorSamples,
  connected,
  defaultConnected,
  onConnectedChange,
  connect,
  disconnect,
  onConnect,
  onDisconnect,
  assistantName = "Claude",
  title = "Connect your tools",
  description,
  searchable = true,
  searchPlaceholder = "Search apps",
  autoPlay,
  footer,
  className = "",
}: ConnectorSetupProps) {
  const reduced = useReducedMotion();
  const [query, setQuery] = useState("");
  const {
    states, connectedIds, expandedId, setExpandedId, dialogId, setDialogId,
    disconnectId, setDisconnectId, disconnectBusy, announcement, rootRef,
    runConnect, cancelConnect, runDisconnect,
  } = useConnectorSetup({
    connectors, connected, defaultConnected, onConnectedChange, connect,
    disconnect, onConnect, onDisconnect, autoPlay,
    usingSamples: connectors === connectorSamples,
  });
  const visible = connectors.filter((c) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const haystack = [c.name, c.description, c.account ?? "", c.host ?? "", c.keywords ?? ""]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
  const dialogConnector = connectors.find((c) => c.id === dialogId);
  const disconnectConnector = connectors.find((c) => c.id === disconnectId);
  const descriptionNode =
    description === undefined
      ? `Let ${assistantName} search and act in the apps your team uses.`
      : description;
  const footerNode =
    footer === undefined
      ? `${assistantName} only sees what you connect, and you can disconnect anytime.`
      : footer;

  return (
    <section
      ref={rootRef}
      aria-label={typeof title === "string" ? title : "Connect your tools"}
      className={`w-full max-w-[520px] rounded-[20px] border border-border-subtle bg-surface p-2 text-[13px] leading-5 text-foreground max-sm:rounded-none max-sm:border-transparent max-sm:bg-transparent ${className}`}
    >
      <div className="flex items-start justify-between gap-4 px-3 pt-3 pb-4 max-sm:flex-col max-sm:gap-2 max-sm:ps-5">
        <div className="min-w-0">
          <h3 className="text-sm leading-[15.4px] font-medium">{title}</h3>
          {descriptionNode && (
            <p className="mt-1.5 text-[13px] leading-[18px] text-muted">{descriptionNode}</p>
          )}
        </div>
        <span dir="ltr" className="inline-flex h-[30px] flex-none items-center gap-1 rounded-full border border-[color-mix(in_oklab,var(--accent)_24%,transparent)] bg-[color-mix(in_oklab,var(--accent)_8%,transparent)] px-2 text-xs leading-6 font-medium text-accent">
          <span className="sr-only">
            {connectedIds.length} of {connectors.length} connected
          </span>
          <span className="relative inline-flex h-6 items-center overflow-hidden" aria-hidden="true">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={connectedIds.length}
                initial={{ y: reduced ? 0 : 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: reduced ? 0 : -10, opacity: 0 }}
                transition={pickTransition(reduced, {
                  duration: motionTokens.duration.fast,
                  ease: motionTokens.ease.standard,
                })}
                className="tabular-nums"
              >
                {connectedIds.length}
              </motion.span>
            </AnimatePresence>
          </span>
          <span aria-hidden="true">of {connectors.length} connected</span>
        </span>
      </div>

      {searchable && (
        <div className="relative">
          <Search
            className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setQuery("");
            }}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="h-10 w-full rounded-[14px] border border-border-subtle bg-surface ps-[43px] pe-11 text-[13px] leading-5 text-foreground outline-none placeholder:text-muted focus:border-[color-mix(in_oklab,var(--accent)_45%,transparent)]"
          />
          {query && (
            <button
              type="button"
              className={`${ghostButton} absolute end-1 top-1/2 size-8 -translate-y-1/2 px-0`}
              aria-label="Clear search"
              onClick={() => setQuery("")}
            >
              <X className="size-4" strokeWidth={1.5} aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {visible.length > 0 ? (
        <ul className="mt-2 space-y-[2px]">
          {visible.map((connector) => (
            <ConnectorRow
              key={connector.id}
              connector={connector}
              state={states[connector.id] ?? idleRow()}
              assistantName={assistantName}
              expanded={expandedId === connector.id}
              onConnect={() => setDialogId(connector.id)}
              onCancel={() => cancelConnect(connector)}
              onToggleDetails={() =>
                setExpandedId((current) => (current === connector.id ? null : connector.id))
              }
              onDisconnect={() => setDisconnectId(connector.id)}
            />
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center px-6 py-14 text-center">
          <p className="text-[13px] leading-5 font-medium">No apps match “{query.trim()}”</p>
          <p className="mt-1 text-xs leading-[18px] text-muted">
            Try an app name or category.
          </p>
          <button
            type="button"
            className={`${secondaryButton} mt-4`}
            onClick={() => setQuery("")}
          >
            Clear search
          </button>
        </div>
      )}

      {footerNode && (
        <p className="px-3 pt-3 pb-2 text-xs leading-[18px] text-muted">{footerNode}</p>
      )}

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      <Dialog.Root
        open={Boolean(dialogConnector)}
        onOpenChange={(open) => {
          if (!open && dialogConnector) cancelConnect(dialogConnector);
        }}
      >
        {dialogConnector && (
          <AuthorizeDialog
            connector={dialogConnector}
            state={states[dialogConnector.id] ?? idleRow()}
            assistantName={assistantName}
            onContinue={() => void runConnect(dialogConnector)}
            onCancel={() => cancelConnect(dialogConnector)}
          />
        )}
      </Dialog.Root>

      <Dialog.Root
        open={Boolean(disconnectConnector)}
        onOpenChange={(open) => {
          if (!open) setDisconnectId(null);
        }}
      >
        {disconnectConnector && (
          <DisconnectDialog
            connector={disconnectConnector}
            state={states[disconnectConnector.id] ?? idleRow()}
            assistantName={assistantName}
            busy={disconnectBusy}
            onKeep={() => setDisconnectId(null)}
            onConfirm={() => void runDisconnect(disconnectConnector)}
          />
        )}
      </Dialog.Root>
    </section>
  );
}
