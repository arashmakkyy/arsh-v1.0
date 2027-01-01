import { useRef, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, TriangleAlert } from "lucide-react";
import { motionTokens, pickTransition } from "./motion";
import { endpointStats } from "./sample-data";
import { Badge, Roll } from "./parts";
import type { WebhookEndpoint, WebhooksLabels } from "./types";

export function EndpointList({
  endpoints,
  selectedId,
  labels,
  detailId,
  flashId,
  onSelect,
}: {
  endpoints: WebhookEndpoint[];
  selectedId: string;
  labels: WebhooksLabels;
  detailId: string;
  flashId: string | null;
  onSelect: (id: string) => void;
}) {
  const reduced = useReducedMotion();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const move = (from: number, to: number) => {
    const next = Math.max(0, Math.min(endpoints.length - 1, to));
    const ep = endpoints[next];
    if (!ep) return;
    onSelect(ep.id);
    refs.current[next]?.focus();
    void from;
  };

  const onKeyDown = (e: KeyboardEvent, index: number) => {
    if (e.key === "ArrowDown") { e.preventDefault(); move(index, index + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(index, index - 1); }
    else if (e.key === "Home") { e.preventDefault(); move(index, 0); }
    else if (e.key === "End") { e.preventDefault(); move(index, endpoints.length - 1); }
  };

  return (
    <div className="border-t border-border py-1">
      {endpoints.map((ep, i) => {
        const { failed, rate } = endpointStats(ep);
        const selected = ep.id === selectedId;
        return (
          <motion.div
            key={ep.id}
            initial={flashId === ep.id && !reduced ? { height: 0, opacity: 0 } : false}
            animate={{ height: "auto", opacity: 1 }}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
            className="relative overflow-hidden"
          >
            {selected && (
              <motion.span
                layoutId="webhooks-endpoint-highlight"
                transition={pickTransition(reduced, motionTokens.spring.responsive)}
                className="absolute inset-x-2 top-0.5 bottom-0.5 rounded-[10px] bg-[color-mix(in_oklab,var(--accent)_8%,var(--surface))] @max-[540px]:inset-x-1.5"
              />
            )}
            {flashId === ep.id && (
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
              aria-controls={detailId}
              onClick={() => onSelect(ep.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className="relative grid w-full cursor-pointer grid-cols-[1fr_auto] items-start gap-x-3 gap-y-1 px-5 py-2.5 text-start focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent @max-[540px]:px-4"
            >
              <span className="grid min-w-0 gap-0.5">
                <span className="truncate text-[13px] leading-[18.85px] font-medium text-foreground">
                  {ep.name}
                </span>
                <span dir="ltr" className="truncate text-start font-mono text-xs leading-[17.4px] text-muted @max-[540px]:overflow-visible @max-[540px]:whitespace-normal @max-[540px]:break-all">
                  <span className="text-secondary">{ep.host}</span>
                  {ep.path}
                </span>
                <span className="sr-only">
                  {labels.events}: {ep.events.join(", ")}.
                </span>
                <span aria-hidden="true" className="hidden gap-1 pt-1 @min-[1100px]:flex">
                  {ep.events.slice(0, 3).map((ev) => (
                    <span
                      key={ev}
                      dir="ltr"
                      className="inline-flex h-[22px] items-center rounded-full border border-border bg-surface px-2 font-mono text-xs leading-4 font-medium text-secondary"
                    >
                      {ev}
                    </span>
                  ))}
                  {ep.events.length > 3 && (
                    <span className="inline-flex h-[22px] items-center rounded-full border border-border bg-surface px-2 font-mono text-xs leading-4 font-medium text-secondary">
                      + {ep.events.length - 3}
                    </span>
                  )}
                </span>
              </span>
              <span className="grid gap-1">
                <span className="text-end text-[13px] leading-[16.9px] font-medium text-foreground">
                  {rate === null ? (
                    <span aria-hidden="true">–</span>
                  ) : (
                    <Roll value={`${rate.toFixed(1)}%`} />
                  )}
                  <span className="sr-only">
                    {rate === null ? `${labels.noEventsYet}.` : `${rate.toFixed(1)}% ${labels.delivered}.`}
                  </span>
                </span>
                {rate === null ? (
                  <Badge tone="neutral" className="w-full">{labels.noEvents}</Badge>
                ) : failed > 0 ? (
                  <Badge tone="amber" className="w-full">
                    <TriangleAlert aria-hidden="true" className="size-3.5" />
                    {failed} {labels.failing}
                  </Badge>
                ) : (
                  <Badge tone="green" className="w-full">
                    <Check aria-hidden="true" className="size-3.5" />
                    {labels.healthy}
                  </Badge>
                )}
              </span>
            </button>
          </motion.div>
        );
      })}
    </div>
  );
}
