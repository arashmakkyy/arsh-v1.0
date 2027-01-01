import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";
import { STATUS_TEXT } from "./sample-data";
import { Badge, CopyButton, SwapText } from "./parts";
import type { WebhookDelivery, WebhooksLabels } from "./types";

export type InspectorTab = "payload" | "headers";

function signatureFor(delivery: WebhookDelivery): string {
  if (delivery.id === "evt_GAYU3UijOD" && delivery.attempt === 1) {
    return "t=1790086364,v1=c5e6a4d414f8475781d9753246cc8dac044d08c777373f4ceef3c6cce2267f18";
  }
  const created = Number(delivery.payload.created ?? 0);
  let hash = 0;
  const seed = `${delivery.id}:${delivery.attempt}`;
  for (const ch of seed) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  let hex = "";
  let state = hash || 1;
  while (hex.length < 64) {
    state = (state * 1103515245 + 12345) >>> 0;
    hex += state.toString(16).padStart(8, "0");
  }
  return `t=${created},v1=${hex.slice(0, 64)}`;
}

export function headersFor(delivery: WebhookDelivery): Array<[string, string]> {
  const apiVersion = String(delivery.payload.api_version ?? "");
  let hash = 0;
  for (const ch of delivery.id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const deliveryId =
    delivery.id === "evt_GAYU3UijOD"
      ? "dlv_7Hn1Pc9"
      : `dlv_${hash.toString(36).slice(0, 7).padStart(7, "0")}`;
  return [
    ["Content-Type", "application/json; charset=utf-8"],
    ["User-Agent", `Halden-Webhooks/${apiVersion.slice(0, 7)}`],
    ["Halden-Event-Id", delivery.id],
    ["Halden-Delivery-Id", deliveryId],
    ["Halden-Attempt", String(delivery.attempt)],
    ["Halden-Signature", signatureFor(delivery)],
  ];
}

function highlightLine(line: string, key: number): ReactNode {
  const parts: ReactNode[] = [];
  const re = /("(?:[^"\\]|\\.)*")(\s*:)?|(-?\d+(?:\.\d+)?)|\b(true|false|null)\b/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(line)) !== null) {
    if (m.index > last) parts.push(line.slice(last, m.index));
    if (m[1] !== undefined) {
      parts.push(
        <span key={i++} className={m[2] ? "text-foreground" : "text-secondary"}>
          {m[1]}
        </span>,
      );
      if (m[2]) parts.push(m[2]);
    } else {
      parts.push(
        <span key={i++} className="text-accent dark:text-[color-mix(in_oklab,var(--accent)_55%,white)]">
          {m[0]}
        </span>,
      );
    }
    last = m.index + m[0].length;
  }
  if (last < line.length) parts.push(line.slice(last));
  return <span key={key}>{parts}</span>;
}

export function Inspector({
  delivery,
  labels,
  tab,
  onTabChange,
  id,
}: {
  delivery: WebhookDelivery;
  labels: WebhooksLabels;
  tab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  id: string;
}) {
  const reduced = useReducedMotion();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const payloadText = JSON.stringify(delivery.payload, null, 2);
  const headers = headersFor(delivery);
  const headersText = headers.map(([k, v]) => `${k}: ${v}`).join("\n");
  const failed = delivery.status >= 400;
  const tabs: Array<{ value: InspectorTab; label: string }> = [
    { value: "payload", label: labels.payload },
    { value: "headers", label: labels.headers },
  ];

  const onTabKeyDown = (e: KeyboardEvent, index: number) => {
    let next: number | null = null;
    if (e.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;
    if (next === null) return;
    e.preventDefault();
    const t = tabs[next];
    if (!t) return;
    onTabChange(t.value);
    tabRefs.current[next]?.focus();
  };

  return (
    <section id={id} aria-label={delivery.event} className="flex flex-col gap-3 px-5 pt-4 pb-5 @max-[540px]:px-4 @min-[880px]:border-s @min-[880px]:border-border">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 dir="ltr" className="truncate text-start font-mono text-[13px] leading-[14.3px] font-medium text-foreground">
            <SwapText text={delivery.event} />
          </h4>
          <p dir="ltr" className="mt-[2px] text-start font-mono @max-[540px]:max-w-[170px] text-xs leading-[17.4px] text-muted">
            <SwapText
              text={`${delivery.id}, attempt ${delivery.attempt}`}
              className="max-w-full [&>span]:whitespace-normal"
            />
          </p>
        </div>
        <CopyButton text={tab === "payload" ? payloadText : headersText} labels={labels} />
      </div>

      <div className="grid gap-1.5">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-2">
          <span className="text-xs leading-[17.4px] text-muted">{labels.response}</span>
          <Badge tone={failed ? "red" : "green"}>
            <bdi dir="ltr">{delivery.status}</bdi>
          </Badge>
          <span className="text-xs leading-[17.4px] text-secondary">
            <SwapText text={`${STATUS_TEXT[delivery.status] ?? ""} in ${delivery.latencyLabel}`} />
          </span>
        </span>
        <code dir="ltr" className="block text-start font-mono text-xs leading-[18px] break-all text-secondary">
          <SwapText text={delivery.responseBody} className="max-w-full [&>span]:whitespace-normal" />
        </code>
      </div>

      <div
        role="tablist"
        aria-label="Request"
        className="flex w-fit gap-0.5 rounded-full bg-[color-mix(in_oklab,var(--foreground)_5%,var(--surface))] p-0.5"
      >
        {tabs.map((t, i) => {
          const active = tab === t.value;
          return (
            <button
              key={t.value}
              type="button"
              role="tab"
              id={`${id}-tab-${t.value}`}
              aria-selected={active}
              aria-controls={`${id}-panel`}
              tabIndex={active ? 0 : -1}
              ref={(el) => { tabRefs.current[i] = el; }}
              onClick={() => onTabChange(t.value)}
              onKeyDown={(e) => onTabKeyDown(e, i)}
              className={`relative h-7 cursor-pointer rounded-full px-3 text-[13px] leading-4 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                active ? "text-accent dark:text-[color-mix(in_oklab,var(--accent)_55%,white)]" : "text-secondary hover:text-foreground"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="webhooks-tab-highlight"
                  transition={pickTransition(reduced, motionTokens.spring.responsive)}
                  className="absolute inset-0 rounded-full bg-[color-mix(in_oklab,var(--accent)_9%,var(--surface))]"
                />
              )}
              <span className="relative">{t.label}</span>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${tab}`}
        tabIndex={0}
        className="h-64 overflow-auto rounded-[14px] border border-border bg-[color-mix(in_oklab,var(--foreground)_3.5%,var(--surface))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {tab === "payload" ? (
          <pre dir="ltr" className="py-3 pe-4 font-mono text-xs leading-5 text-muted">
            <code>
              {payloadText.split("\n").map((line, i) => (
                <span key={i} className="grid grid-cols-[40px_1fr]">
                  <span aria-hidden="true" className="pe-4 text-end select-none">
                    {i + 1}
                  </span>
                  <span className="whitespace-pre">{highlightLine(line, i)}</span>
                </span>
              ))}
            </code>
          </pre>
        ) : (
          <dl dir="ltr" className="grid gap-2 px-4 py-3 text-start">
            {headers.map(([name, value]) => (
              <div key={name} className="grid grid-cols-[144px_1fr] gap-3 @max-[540px]:grid-cols-1 @max-[540px]:gap-0">
                <dt className="text-xs leading-5 font-medium text-muted">{name}</dt>
                <dd className="font-mono text-xs leading-5 break-all text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
