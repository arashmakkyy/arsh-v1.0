import { useRef, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, RotateCcw } from "lucide-react";
import { motionTokens, pickTransition } from "./motion";
import { Badge, SecondaryButton } from "./parts";
import type { WebhookDelivery, WebhookEndpoint, WebhooksLabels } from "./types";

export function DeliveryList({
  endpoint,
  selectedId,
  labels,
  inspectorId,
  sendingId,
  flashId,
  onSelect,
  onRetry,
}: {
  endpoint: WebhookEndpoint;
  selectedId: string | null;
  labels: WebhooksLabels;
  inspectorId: string;
  sendingId: string | null;
  flashId: string | null;
  onSelect: (id: string) => void;
  onRetry: (delivery: WebhookDelivery) => void;
}) {
  const reduced = useReducedMotion();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const deliveries = endpoint.deliveries;

  const move = (to: number) => {
    const next = Math.max(0, Math.min(deliveries.length - 1, to));
    const d = deliveries[next];
    if (!d) return;
    onSelect(d.id);
    refs.current[next]?.focus();
  };
  const onKeyDown = (e: KeyboardEvent, index: number) => {
    if (e.key === "ArrowDown") { e.preventDefault(); move(index + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(index - 1); }
    else if (e.key === "Home") { e.preventDefault(); move(0); }
    else if (e.key === "End") { e.preventDefault(); move(deliveries.length - 1); }
  };

  return (
    <div className="pt-3 pb-[13px]">
      <h4 className="px-5 text-xs leading-[13.2px] font-medium text-muted @max-[540px]:px-4">
        {labels.recentDeliveries}
      </h4>
      <div
        aria-label={`${labels.recentDeliveries} to ${endpoint.name}`}
        className="mt-[6px] max-h-[220px] overflow-y-auto @max-[540px]:max-h-[270px]"
      >
        {deliveries.map((d, i) => {
          const selected = d.id === selectedId;
          const failed = d.status >= 400;
          const sending = sendingId === d.id;
          return (
            <motion.div
              key={d.id}
              initial={flashId === d.id && !reduced ? { height: 0, opacity: 0 } : false}
              animate={{ height: "auto", opacity: 1 }}
              transition={pickTransition(reduced, motionTokens.spring.smooth)}
              className="relative grid grid-cols-[1fr_auto] overflow-hidden"
            >
              {selected && (
                <motion.span
                  layoutId="webhooks-delivery-highlight"
                  transition={pickTransition(reduced, motionTokens.spring.responsive)}
                  className="absolute inset-x-2 top-0.5 bottom-0.5 rounded-[10px] bg-[color-mix(in_oklab,var(--accent)_8%,var(--surface))] @max-[540px]:inset-x-1.5"
                />
              )}
              {flashId === d.id && (
                <motion.span
                  initial={{ opacity: reduced ? 0 : 1 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 1.4, ease: "easeOut" }}
                  className="pointer-events-none absolute inset-x-2 top-0.5 bottom-0.5 rounded-[10px] bg-[color-mix(in_oklab,var(--accent)_12%,transparent)] @max-[540px]:inset-x-1.5"
                />
              )}
              <button
                type="button"
                ref={(el) => { refs.current[i] = el; }}
                aria-current={selected ? "true" : undefined}
                aria-controls={inspectorId}
                onClick={() => onSelect(d.id)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className="relative grid min-h-10 min-w-0 cursor-pointer grid-cols-[44px_1fr_auto] items-center gap-x-3 py-1.5 ps-5 pe-1 text-start focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent @max-[540px]:grid-cols-[44px_1fr] @max-[540px]:gap-x-1.5 @max-[540px]:gap-y-0.5 @max-[540px]:min-h-[53.4px] @max-[540px]:ps-4"
              >
                <Badge tone={failed ? "red" : "green"} className="w-[42px] @max-[540px]:row-span-2">
                  <bdi dir="ltr">{d.status}</bdi>
                </Badge>
                <span className="flex min-w-0 items-center gap-2">
                  <span dir="ltr" className="truncate font-mono text-xs leading-[17.4px] text-foreground @max-[540px]:overflow-visible @max-[540px]:whitespace-normal @max-[540px]:break-all">
                    {d.event}
                  </span>
                  {d.attempt > 1 && (
                    <span className="shrink-0 text-xs leading-[17.4px] text-muted">
                      {labels.attempt} <bdi dir="ltr">{d.attempt}</bdi>
                    </span>
                  )}
                  {d.test && (
                    <span className="shrink-0 text-xs leading-[17.4px] text-muted">{labels.test}</span>
                  )}
                </span>
                <span className="flex items-center gap-3 @max-[540px]:col-start-2">
                  <span dir="ltr" className="text-end text-xs leading-[17.4px] text-secondary">
                    {d.latencyLabel}
                  </span>
                  <span dir="ltr" className="w-[53.5px] text-xs leading-[17.4px] text-muted @max-[540px]:w-auto">
                    {d.timeLabel}
                  </span>
                </span>
              </button>
              <span className="relative flex w-[100px] items-center justify-end pe-4 @max-[540px]:w-auto">
                <AnimatePresence mode="wait" initial={false}>
                  {failed && !d.resolved ? (
                    <motion.span
                      key="retry"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={pickTransition(reduced, { duration: 0.18, ease: motionTokens.ease.standard })}
                    >
                      <SecondaryButton
                        onClick={() => onRetry(d)}
                        ariaLabel={`${labels.retry} ${d.event}`}
                        className="w-20"
                      >
                        <RotateCcw aria-hidden="true" className={`size-3.5 shrink-0 ${sending ? "animate-spin" : ""}`} />
                        {sending ? labels.sending : labels.retry}
                      </SecondaryButton>
                    </motion.span>
                  ) : d.resolved ? (
                    <motion.span
                      key="resolved"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={pickTransition(reduced, { duration: 0.18, ease: motionTokens.ease.standard })}
                      className="flex items-center gap-1.5 pe-1 text-[13px] leading-[18.85px] font-medium text-tone-green"
                    >
                      <Check aria-hidden="true" className="size-3.5" />
                      {labels.resolved}
                    </motion.span>
                  ) : null}
                </AnimatePresence>
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
