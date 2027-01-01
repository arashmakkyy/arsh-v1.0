import { useRef, useState } from "react";
import { LoaderCircle, RotateCcw } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { highlightJson } from "./highlight";
import { motionTokens, pickTransition } from "./motion";
import {
  ACCENT_TEXT,
  CopyButton,
  StatusChip,
  Timeline,
  formatDuration,
  statusKind,
  statusText,
  type Phase,
} from "./parts";
import type { WebhookDelivery, WebhookTesterLabels } from "./types";

type Tab = "body" | "headers" | "request";

function requestText(delivery: WebhookDelivery, signatureHeader: string): string {
  const url = new URL(delivery.request.url);
  const headers = { ...delivery.request.headers };
  const signature = headers["stripe-signature"];
  delete headers["stripe-signature"];
  if (signature) headers[signatureHeader] = signature;
  const lines = [
    `POST ${url.pathname} HTTP/1.1`,
    `host: ${url.host}`,
    ...Object.entries(headers).map(([k, v]) => `${k}: ${v}`),
  ];
  return `${lines.join("\n")}\n\n${delivery.request.body}`;
}

function headersText(delivery: WebhookDelivery, labels: WebhookTesterLabels): string {
  if (!delivery.response.headers) return labels.noResponseHeaders;
  const lines = [
    `HTTP/1.1 ${statusText(delivery, labels)}`,
    ...Object.entries(delivery.response.headers).map(([k, v]) => `${k}: ${v}`),
  ];
  return lines.join("\n");
}

export interface ResponseProps {
  phase: Phase;
  deliveries: WebhookDelivery[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
  onRetry: (delivery: WebhookDelivery) => void;
  retryingId: string | undefined;
  signatureHeader: string;
  labels: WebhookTesterLabels;
}

export function ResponseColumn(props: ResponseProps) {
  const { labels } = props;
  const [tab, setTab] = useState<Tab>("body");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduced = useReducedMotion();
  const delivery = props.deliveries.find((d) => d.id === props.selectedId) ?? props.deliveries[0];
  const failed = props.deliveries.filter((d) => statusKind(d) !== "ok").length;
  const tabs: Array<{ id: Tab; label: string }> = [
    { id: "body", label: labels.body },
    { id: "headers", label: labels.headers },
    { id: "request", label: labels.request },
  ];
  const content = !delivery
    ? ""
    : tab === "body"
      ? (delivery.response.body ?? labels.noResponseBody)
      : tab === "headers"
        ? headersText(delivery, labels)
        : requestText(delivery, props.signatureHeader);
  const copyLabel =
    tab === "body" ? labels.copyBody : tab === "headers" ? labels.copyHeaders : labels.copyRequest;

  const onTabKey = (e: React.KeyboardEvent, index: number) => {
    let next: number | undefined;
    if (e.key === "ArrowRight") next = (index + 1) % tabs.length;
    if (e.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = tabs.length - 1;
    if (next !== undefined) {
      e.preventDefault();
      setTab(tabs[next]!.id);
      tabRefs.current[next]?.focus();
    }
  };

  return (
    <div className="flex min-w-0 flex-col gap-3 border-t border-border-subtle p-4 pb-3 @min-[680px]:border-t-0 @min-[680px]:border-s">
      <Timeline phase={props.phase} delivery={delivery} labels={labels} />

      <div className="overflow-hidden rounded-[10px] border border-border">
        <div className="flex h-10 items-center px-1">
          <div role="tablist" aria-label={labels.body} className="flex items-center">
            {tabs.map((item, i) => (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`webhook-tab-${item.id}`}
                aria-selected={tab === item.id}
                aria-controls="webhook-panel"
                tabIndex={tab === item.id ? 0 : -1}
                onClick={() => setTab(item.id)}
                onKeyDown={(e) => onTabKey(e, i)}
                className={`relative h-[39px] cursor-pointer px-2 text-xs leading-5 focus-visible:outline-2 focus-visible:outline-accent ${
                  tab === item.id ? "font-normal" : "text-secondary hover:text-foreground"
                }`}
                style={tab === item.id ? { color: ACCENT_TEXT } : undefined}
              >
                {item.label}
                {tab === item.id ? (
                  <motion.span
                    layoutId="webhook-tab-underline"
                    aria-hidden="true"
                    className="absolute inset-x-2 bottom-0 h-0.5 rounded-full"
                    style={{ background: ACCENT_TEXT }}
                    transition={pickTransition(reduced, motionTokens.spring.responsive)}
                  />
                ) : null}
              </button>
            ))}
          </div>
          <span className="ms-auto">
            <CopyButton label={copyLabel} value={content} />
          </span>
        </div>
        <div
          role="tabpanel"
          id="webhook-panel"
          aria-labelledby={`webhook-tab-${tab}`}
          tabIndex={0}
          className="h-[156px] overflow-auto rounded-b-[9px] border-t border-border-subtle bg-[color-mix(in_oklab,var(--foreground)_2.5%,var(--surface))] focus-visible:outline-2 focus-visible:outline-accent"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.pre
              key={`${delivery?.id ?? "none"}-${tab}`}
              dir="ltr"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={pickTransition(reduced, { duration: 0.16 })}
              className="p-3 font-mono text-xs leading-5 whitespace-pre text-foreground"
            >
              {tab === "body" && delivery?.response.body
                ? highlightJson(content)
                : tab === "request" && delivery
                  ? highlightJson(content)
                  : content}
            </motion.pre>
          </AnimatePresence>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <div className="flex h-4 items-center">
          <h3 className="font-[family-name:var(--font-display)] text-xs leading-[13.2px] font-medium text-foreground">
            {labels.recentDeliveries}
          </h3>
          {failed > 0 ? (
            <span className="ms-auto text-xs leading-4 text-muted tabular-nums">
              {labels.failed.replace("{count}", String(failed))}
            </span>
          ) : null}
        </div>
        <ul className="-mx-1 h-[168px] overflow-y-auto p-1 @max-[480px]:h-[216px]">
          <AnimatePresence initial={false}>
            {props.deliveries.map((item) => {
              const selected = item.id === delivery?.id;
              const retrying = item.id === props.retryingId;
              return (
                <motion.li
                  key={item.id}
                  layout={!reduced}
                  initial={{ opacity: 0, y: reduced ? 0 : -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={pickTransition(reduced, motionTokens.spring.responsive)}
                  className={`grid h-10 grid-cols-[1fr_78px] items-stretch rounded-[10px] @max-[480px]:min-h-[52px] @max-[480px]:grid-cols-[1fr_72px] ${
                    selected
                      ? "bg-[color-mix(in_oklab,var(--accent)_10%,var(--surface))]"
                      : ""
                  }`}
                >
                  <button
                    type="button"
                    aria-current={selected || undefined}
                    aria-label={`${item.event}, ${statusText(item, labels)}, ${item.time}`}
                    onClick={() => props.onSelect(item.id)}
                    className={`grid min-w-0 cursor-pointer items-center gap-3 rounded-[10px] ps-2 pe-2.5 text-start focus-visible:outline-2 focus-visible:outline-accent ${
                      statusKind(item) === "ok"
                        ? "col-span-2 grid-cols-[76px_1fr_53.5px_60px] @max-[480px]:grid-cols-[76px_1fr_43.6px]"
                        : "grid-cols-[76px_1fr_53.5px] @max-[480px]:grid-cols-[76px_1fr]"
                    }`}
                  >
                    <StatusChip delivery={item} labels={labels} sending={retrying} />
                    <span dir="ltr" className="truncate text-start font-mono text-xs leading-5 text-foreground @max-[480px]:overflow-visible @max-[480px]:whitespace-normal">
                      {item.event.replace(/\./g, ".\u200b")}
                    </span>
                    <span className="text-end text-xs leading-5 whitespace-nowrap text-muted tabular-nums @max-[480px]:hidden">
                      <bdi dir="ltr">{item.time}</bdi>
                    </span>
                    {statusKind(item) === "ok" ? (
                      <span className="text-end text-xs leading-5 whitespace-nowrap text-muted tabular-nums">
                        <bdi dir="ltr">{formatDuration(item.response.durationMs)}</bdi>
                      </span>
                    ) : null}
                  </button>
                  {statusKind(item) !== "ok" ? (
                    <button
                      type="button"
                      disabled={retrying}
                      aria-label={labels.retryDelivery.replace("{event}", item.event)}
                      onClick={() => props.onRetry(item)}
                      className="me-1 flex h-8 w-[68px] shrink-0 self-center justify-self-end cursor-pointer items-center justify-center gap-1.5 rounded-[13px] text-[13px] leading-[18.85px] font-medium text-secondary transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-default"
                    >
                      {retrying ? (
                        <LoaderCircle aria-hidden="true" strokeWidth={1.5} className="size-4 animate-spin" />
                      ) : (
                        <RotateCcw aria-hidden="true" strokeWidth={1.5} className="size-4" />
                      )}
                      {labels.retry}
                    </button>
                  ) : null}
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  );
}
