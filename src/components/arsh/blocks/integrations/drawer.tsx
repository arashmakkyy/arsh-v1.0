import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Select from "@radix-ui/react-select";
import { motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown, Eye, PenLine, PlugZap, RefreshCw, X } from "lucide-react";
import { SYNC_OPTIONS } from "./data";
import { motionTokens, pickTransition } from "./motion";
import { AvatarOrb, ConnectButton, ConnectedBadge } from "./parts";
import type { Integration, IntegrationsLabels, SyncFrequency } from "./types";

const SCOPE_ICONS = { read: Eye, write: PenLine, sync: RefreshCw } as const;
const HOLD_MS = 1200;

function HoldToDisconnect({ labels, onConfirm }: { labels: IntegrationsLabels; onConfirm: () => void }) {
  const [progress, setProgress] = useState(0);
  const frame = useRef<number>(0);
  const start = useRef(0);
  const done = useRef(false);

  const stop = () => {
    cancelAnimationFrame(frame.current);
    if (!done.current) setProgress(0);
  };
  const begin = () => {
    if (done.current) return;
    start.current = performance.now() - progress * HOLD_MS;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start.current) / HOLD_MS);
      setProgress(p);
      if (p >= 1) {
        done.current = true;
        onConfirm();
        return;
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return (
    <button
      type="button"
      aria-describedby="integrations-hold-hint"
      onPointerDown={begin}
      onPointerUp={stop}
      onPointerLeave={stop}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          begin();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") stop();
      }}
      onContextMenu={(e) => e.preventDefault()}
      className="relative flex h-10 touch-none items-center gap-2 overflow-hidden rounded-[14px] border border-border bg-surface px-4 text-[13px] leading-[18.2px] font-medium tracking-[-0.13px] text-foreground outline-none select-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 start-0 bg-foreground"
        style={{ width: `${progress * 100}%` }}
      />
      <span className="relative flex items-center gap-2 mix-blend-difference invert">
        <PlugZap size={16} strokeWidth={1.5} aria-hidden="true" />
        <span>{labels.holdToDisconnect}</span>
      </span>
      <span id="integrations-hold-hint" className="sr-only">
        {labels.holdHint}
      </span>
    </button>
  );
}

export function IntegrationDrawer({
  item,
  labels,
  connecting,
  onClose,
  onConnect,
  onDisconnect,
  onSyncChange,
}: {
  item: Integration | null;
  labels: IntegrationsLabels;
  connecting: boolean;
  onClose: () => void;
  onConnect: (item: Integration) => void;
  onDisconnect: (item: Integration) => void;
  onSyncChange: (item: Integration, sync: SyncFrequency) => void;
}) {
  const reduced = useReducedMotion();
  const sync = SYNC_OPTIONS.find((o) => o.value === (item?.sync ?? "real-time")) ?? SYNC_OPTIONS[0]!;
  return (
    <Dialog.Root open={item !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay asChild>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={pickTransition(reduced, { duration: 0.22, ease: motionTokens.ease.standard })}
            className="fixed inset-0 z-50 bg-[oklch(10%_0_0/0.38)] backdrop-blur-[4px]"
          />
        </Dialog.Overlay>
        <Dialog.Content asChild aria-describedby={undefined}>
          <motion.div
            initial={reduced ? { opacity: 0 } : { x: "100%" }}
            animate={reduced ? { opacity: 1 } : { x: 0 }}
            transition={pickTransition(reduced, motionTokens.spring.gentle)}
            className="fixed inset-y-0 end-0 z-50 flex w-[480px] max-w-[calc(100vw-16px)] flex-col overflow-y-auto rounded-s-[22px] border border-border bg-surface shadow-[var(--shadow-floating)] outline-none"
          >
            {item ? (
              <>
                <div className="relative border-b border-border-subtle px-5 pt-5 pb-[18px]">
                  <Dialog.Title className="pe-10 text-[17px] leading-[23.8px] font-medium tracking-[-0.17px] text-foreground">
                    {item.name}
                  </Dialog.Title>
                  <p className="mt-2 pe-10 text-[13px] leading-[18.2px] tracking-[-0.13px] text-secondary">
                    <bdi dir="ltr">{item.description}</bdi>
                  </p>
                  <Dialog.Close
                    aria-label={labels.close}
                    className="absolute end-5 top-4 flex size-8 items-center justify-center rounded-[14px] border border-border bg-[color-mix(in_oklab,var(--surface-muted)_65%,transparent)] text-secondary transition-colors duration-150 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
                  >
                    <X size={16} strokeWidth={1.5} aria-hidden="true" />
                  </Dialog.Close>
                </div>
                <div className="px-5 pt-[23px] pb-5">
                  {item.connected ? (
                    <>
                      <ConnectedBadge labels={labels} />
                      {item.connectedBy ? (
                        <div className="mt-[13px] flex items-center gap-2.5">
                          {item.orb ? <AvatarOrb orb={item.orb} /> : null}
                          <p className="text-[13px] leading-[18.2px] tracking-[-0.13px] text-secondary">
                            <bdi dir="ltr">
                              {labels.connectedBy(item.connectedBy, item.connectedOn ?? "")}
                            </bdi>
                          </p>
                        </div>
                      ) : null}
                    </>
                  ) : (
                    <>
                      <ConnectButton labels={labels} connecting={connecting} onConnect={() => onConnect(item)} />
                      <p className="mt-3 text-[13px] leading-[18.2px] tracking-[-0.13px] text-secondary">
                        {labels.notConnectedYet}
                      </p>
                    </>
                  )}
                  <h3 className="mt-5 text-[13px] leading-[14.3px] font-medium tracking-[-0.13px] text-foreground">
                    {labels.access}
                  </h3>
                  <p className="mt-1 text-[13px] leading-[18.2px] tracking-[-0.13px] text-muted">
                    {item.connected ? labels.canAccess(item.name) : labels.willAccess(item.name)}
                  </p>
                  <ul className="mt-[13px]">
                    {item.scopes.map((scope) => {
                      const Icon = SCOPE_ICONS[scope.icon];
                      return (
                        <li
                          key={scope.text}
                          className="flex items-center gap-3 border-t border-border-subtle py-3 text-[13px] leading-[18.2px] tracking-[-0.13px] text-foreground"
                        >
                          <Icon size={16} strokeWidth={1.5} className="shrink-0 text-secondary" aria-hidden="true" />
                          <span>
                            <bdi dir="ltr">{scope.text}</bdi>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  {item.connected ? (
                    <>
                      <label
                        htmlFor="integrations-sync"
                        className="mt-[21px] block text-[13px] leading-[18.2px] font-medium tracking-[-0.13px] text-foreground"
                      >
                        {labels.syncFrequency}
                      </label>
                      <Select.Root
                        value={sync.value}
                        onValueChange={(v) => onSyncChange(item, v as SyncFrequency)}
                      >
                        <Select.Trigger
                          id="integrations-sync"
                          className="mt-2 flex h-10 w-full items-center justify-between rounded-[14px] border border-border bg-surface px-3 text-[13px] leading-[18.2px] tracking-[-0.13px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
                        >
                          <Select.Value />
                          <Select.Icon>
                            <ChevronDown size={16} strokeWidth={1.5} className="text-secondary" aria-hidden="true" />
                          </Select.Icon>
                        </Select.Trigger>
                        <Select.Portal>
                          <Select.Content
                            position="popper"
                            sideOffset={4}
                            className="z-[60] w-[var(--radix-select-trigger-width)] overflow-hidden rounded-2xl border border-border bg-surface p-1.5 shadow-[var(--shadow-floating)]"
                          >
                            <Select.Viewport>
                              {SYNC_OPTIONS.map((option) => (
                                <Select.Item
                                  key={option.value}
                                  value={option.value}
                                  className="relative flex h-9 cursor-default items-center rounded-[10px] ps-[11px] pe-[34px] text-[13px] leading-[18.2px] tracking-[-0.13px] text-foreground outline-none select-none data-[highlighted]:bg-surface-muted data-[state=checked]:bg-surface-muted"
                                >
                                  <Select.ItemText>{option.label}</Select.ItemText>
                                  <Select.ItemIndicator className="absolute end-3">
                                    <Check size={14} strokeWidth={1.5} aria-hidden="true" />
                                  </Select.ItemIndicator>
                                </Select.Item>
                              ))}
                            </Select.Viewport>
                          </Select.Content>
                        </Select.Portal>
                      </Select.Root>
                      <p className="mt-2 text-xs leading-[16.8px] tracking-[-0.12px] text-muted">
                        <bdi dir="ltr">{sync.hint}</bdi>
                      </p>
                      <div className="mt-5 border-t border-border-subtle pt-5">
                        <HoldToDisconnect labels={labels} onConfirm={() => onDisconnect(item)} />
                        <p className="mt-3 text-xs leading-[16.8px] tracking-[-0.12px] text-muted">
                          <bdi dir="ltr">{labels.disconnectNote(item.name)}</bdi>
                        </p>
                      </div>
                    </>
                  ) : null}
                </div>
              </>
            ) : null}
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
