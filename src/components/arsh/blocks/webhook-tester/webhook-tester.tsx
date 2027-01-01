import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FlaskConical } from "lucide-react";
import { StripeLogo } from "./brand-icons";
import {
  SAMPLE_DELIVERIES,
  SAMPLE_ENDPOINT,
  SAMPLE_EVENTS,
  SAMPLE_SECRET,
  payloadText,
  signPayload,
  validEndpoint,
} from "./data";
import { RequestEditor } from "./editor";
import { isJson } from "./highlight";
import { ACCENT_TEXT, statusText, type Phase } from "./parts";
import { ResponseColumn } from "./response";
import {
  DEFAULT_LABELS,
  type WebhookDelivery,
  type WebhookTestRequest,
  type WebhookTestResponse,
  type WebhookTesterProps,
} from "./types";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function WebhookTester({
  defaultEndpoint = SAMPLE_ENDPOINT,
  onEndpointChange,
  events = SAMPLE_EVENTS,
  defaultEvent,
  secret = SAMPLE_SECRET,
  defaultDeliveries = SAMPLE_DELIVERIES,
  onSend,
  onRetry,
  source,
  signatureHeader = "stripe-signature",
  autoPlay,
  labels: labelOverrides,
  className,
}: WebhookTesterProps) {
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...labelOverrides }), [labelOverrides]);
  const [endpoint, setEndpoint] = useState(defaultEndpoint);
  const [eventType, setEventType] = useState(defaultEvent ?? events[0]?.type ?? "");
  const [payload, setPayload] = useState(() =>
    payloadText(events.find((e) => e.type === (defaultEvent ?? events[0]?.type)) ?? events[0]!),
  );
  const [deliveries, setDeliveries] = useState<WebhookDelivery[]>(defaultDeliveries);
  const [selectedId, setSelectedId] = useState<string | undefined>(defaultDeliveries[0]?.id);
  const [phase, setPhase] = useState<Phase>("done");
  const [retryingId, setRetryingId] = useState<string | undefined>(undefined);
  const [announcement, setAnnouncement] = useState("");
  const rootRef = useRef<HTMLElement>(null);
  const interacted = useRef(false);
  const sending = phase === "signing" || phase === "sending";
  const payloadValid = isJson(payload);
  const endpointValid = validEndpoint(endpoint);
  const canSend = payloadValid && endpointValid && !sending;
  const sourceName = source?.name ?? "Stripe";

  const deliver = useCallback(
    async (request: WebhookTestRequest, retryOf?: WebhookDelivery) => {
      const controller = new AbortController();
      const started = performance.now();
      let response: WebhookTestResponse;
      try {
        if (retryOf && onRetry) {
          response = await onRetry(retryOf, controller.signal);
        } else if (onSend) {
          response = await onSend(request, controller.signal);
        } else {
          await wait(650);
          response = {
            status: 200,
            durationMs: 184,
            body: '{\n  "received": true\n}',
            headers: {
              "content-type": "application/json; charset=utf-8",
              "content-length": "22",
              date: new Date().toUTCString(),
              server: "Vercel",
              "x-request-id": `req_${Math.random().toString(36).slice(2, 12)}`,
              "x-vercel-id": `fra1::iad1::${Math.random().toString(36).slice(2, 7)}-${Date.now()}`,
            },
          };
        }
      } catch (error) {
        response = {
          status: 0,
          durationMs: Math.round(performance.now() - started),
          error: error instanceof Error ? error.message : "Request failed",
        };
      }
      const now = new Date();
      const delivery: WebhookDelivery = {
        id: `d-${now.getTime()}`,
        event: request.event,
        time: now.toTimeString().slice(0, 8),
        request,
        response,
      };
      setDeliveries((prev) => [delivery, ...prev]);
      setSelectedId(delivery.id);
      setPhase("done");
      setRetryingId(undefined);
      setAnnouncement(
        `${delivery.event}: ${statusText(delivery, labels)} in ${response.durationMs} ms.${
          onSend || onRetry ? "" : ` ${labels.simulated}`
        }`,
      );
      return delivery;
    },
    [labels, onRetry, onSend],
  );

  const send = useCallback(
    async (retryOf?: WebhookDelivery) => {
      if (sending) return;
      const body = retryOf?.request.body ?? payload;
      const event = retryOf?.event ?? eventType;
      const url = retryOf?.request.url ?? endpoint;
      setPhase("signing");
      if (retryOf) setRetryingId(retryOf.id);
      const timestamp = Math.floor(Date.now() / 1000);
      const signature = await signPayload(secret, timestamp, body);
      const request: WebhookTestRequest = {
        url,
        event,
        body,
        headers: {
          "content-type": "application/json; charset=utf-8",
          "content-length": String(new TextEncoder().encode(body).length),
          "user-agent": `${sourceName}/1.0 (+https://stripe.com/docs/webhooks)`,
          [signatureHeader]: `t=${timestamp},v1=${signature}`,
        },
        timestamp,
        signature,
      };
      setPhase("sending");
      await deliver(request, retryOf);
    },
    [deliver, endpoint, eventType, payload, secret, sending, signatureHeader, sourceName],
  );

  const shouldAutoPlay = autoPlay ?? !onSend;
  useEffect(() => {
    if (!shouldAutoPlay || !rootRef.current) return;
    const root = rootRef.current;
    let timer: number | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          timer = window.setTimeout(() => {
            if (!interacted.current) void send();
          }, 1000);
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(root);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
    // Autoplay runs once on mount; send identity changes are intentional to ignore.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldAutoPlay]);

  return (
    <section
      ref={rootRef}
      aria-label={labels.title}
      className={`@container mx-auto w-full max-w-[760px] overflow-hidden rounded-3xl border border-border bg-surface text-foreground ${className ?? ""}`}
    >
      <header className="flex items-center gap-3 px-4 py-4 @min-[480px]:px-5">
        <span className="flex size-4 shrink-0 items-center justify-center" aria-hidden="true">
          {source?.mark ?? <StripeLogo size={16} />}
        </span>
        <div className="min-w-0">
          <h2 className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium">
            {labels.title}
          </h2>
          <p className="truncate text-xs leading-4 text-muted">
            {labels.subtitle.replace("{source}", sourceName)}
          </p>
        </div>
        <span
          className="ms-auto inline-flex h-6 shrink-0 items-center gap-1 rounded-full border ps-1.5 pe-2 text-xs leading-4 font-medium whitespace-nowrap"
          style={{
            color: ACCENT_TEXT,
            borderColor: "color-mix(in oklab, var(--accent) 24%, transparent)",
            background: "color-mix(in oklab, var(--accent) 8%, var(--surface))",
          }}
        >
          <FlaskConical aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
          {labels.testMode}
        </span>
      </header>

      <div className="grid border-t border-border-subtle @min-[680px]:grid-cols-2">
        <RequestEditor
          endpoint={endpoint}
          onEndpoint={(value) => {
            setEndpoint(value);
            onEndpointChange?.(value);
          }}
          events={events}
          eventType={eventType}
          onEvent={(type) => {
            setEventType(type);
            const event = events.find((e) => e.type === type);
            if (event) setPayload(payloadText(event));
          }}
          secret={secret}
          payload={payload}
          onPayload={setPayload}
          sending={sending}
          canSend={canSend}
          hint={!payloadValid ? "payload" : !endpointValid ? "endpoint" : "keys"}
          onSend={() => void send()}
          onInteract={() => {
            interacted.current = true;
          }}
          labels={labels}
        />
        <ResponseColumn
          phase={phase}
          deliveries={deliveries}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onRetry={(delivery) => void send(delivery)}
          retryingId={retryingId}
          signatureHeader={signatureHeader}
          labels={labels}
        />
      </div>
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </section>
  );
}
