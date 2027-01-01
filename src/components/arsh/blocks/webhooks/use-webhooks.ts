import { useEffect, useMemo, useRef, useState } from "react";
import { sampleEndpoints, endpointStats, API_VERSION_CURRENT } from "./sample-data";
import { defaultLabels, type WebhookDelivery, type WebhookEndpoint, type WebhooksProps } from "./types";
import type { NewEndpointInput, ShellMode } from "./add-form";
import type { InspectorTab } from "./inspector";

const SAMPLE_NOW = "14:32:14";

function defaultDeliveryId(endpoint: WebhookEndpoint): string | null {
  const failed = endpoint.deliveries.find((d) => d.status >= 400 && !d.resolved);
  return (failed ?? endpoint.deliveries[0])?.id ?? null;
}

function simulateSecret(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let out = "whsec_";
  for (let i = 0; i < 32; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export function useWebhooks({
  initialEndpoints = sampleEndpoints,
  labels: labelOverrides,
  currentUser = "Sofia Ramirez",
  todayLabel = "Sep 22, 2026",
  generateSecret = simulateSecret,
  onAddEndpoint,
  onRetryDelivery,
  onSendTestEvent,
}: WebhooksProps) {
  const labels = { ...defaultLabels, ...labelOverrides };

  const [endpoints, setEndpoints] = useState<WebhookEndpoint[]>(initialEndpoints);
  const [selectedEndpointId, setSelectedEndpointId] = useState<string>(
    initialEndpoints[0]?.id ?? "",
  );
  const [selectedDeliveryByEndpoint, setSelectedDeliveryByEndpoint] = useState<
    Record<string, string | null>
  >(() =>
    Object.fromEntries(initialEndpoints.map((ep) => [ep.id, defaultDeliveryId(ep)])),
  );
  const [tab, setTab] = useState<InspectorTab>("payload");
  const [shellMode, setShellMode] = useState<ShellMode>("closed");
  const [secret, setSecret] = useState("");
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [testSending, setTestSending] = useState(false);
  const [flashEndpointId, setFlashEndpointId] = useState<string | null>(null);
  const [flashDeliveryId, setFlashDeliveryId] = useState<string | null>(null);
  const [status, setStatus] = useState(
    "Pick a delivery to inspect its payload and headers.",
  );
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const endpoint = (endpoints.find((ep) => ep.id === selectedEndpointId) ??
    endpoints[0]) as WebhookEndpoint;
  const selectedDeliveryId = endpoint
    ? (selectedDeliveryByEndpoint[endpoint.id] ?? defaultDeliveryId(endpoint))
    : null;
  const delivery =
    endpoint?.deliveries.find((d) => d.id === selectedDeliveryId) ?? null;

  const failingEndpoints = useMemo(
    () => endpoints.filter((ep) => endpointStats(ep).failed > 0).length,
    [endpoints],
  );
  const countNote =
    failingEndpoints === 0
      ? "all endpoints healthy"
      : `${failingEndpoints} with failed deliveries`;


  const selectEndpoint = (id: string) => setSelectedEndpointId(id);
  const selectDelivery = (id: string) =>
    setSelectedDeliveryByEndpoint((prev) => ({ ...prev, [endpoint.id]: id }));

  const handleAdd = ({ url, description, events }: NewEndpointInput) => {
    const parsed = new URL(url);
    const newSecret = generateSecret();
    const created: WebhookEndpoint = {
      id: `endpoint-${Date.now()}`,
      name: description || parsed.hostname,
      host: parsed.hostname,
      path: parsed.pathname === "/" ? "" : parsed.pathname,
      events,
      addedBy: currentUser,
      addedOn: todayLabel,
      secretMasked: `whsec_••••${newSecret.slice(-4)}`,
      apiVersion: API_VERSION_CURRENT,
      volume: Array.from({ length: 48 }, () => 0),
      volumeFailed: Array.from({ length: 48 }, () => 0),
      deliveries: [],
    };
    setEndpoints((prev) => [created, ...prev]);
    setSelectedEndpointId(created.id);
    setSelectedDeliveryByEndpoint((prev) => ({ ...prev, [created.id]: null }));
    setSecret(newSecret);
    setShellMode("reveal");
    setFlashEndpointId(created.id);
    setStatus(`${created.name} added. Copy the signing secret now, it will not be shown again.`);
    onAddEndpoint?.(created);
  };

  const handleDone = () => {
    setShellMode("closed");
    setStatus(`${endpoint.name} added. Send a test event to check that it answers.`);
  };

  const handleRetry = (target: WebhookDelivery) => {
    if (sendingId) return;
    setSendingId(target.id);
    setStatus(`Retrying ${target.event} to ${endpoint.host}.`);
    onRetryDelivery?.(endpoint, target);
    later(() => {
      const attempt = target.attempt + 1;
      const retried: WebhookDelivery = {
        ...target,
        id: `${target.id}-attempt-${attempt}`,
        status: 200,
        latencyLabel: "146 ms",
        timeLabel: SAMPLE_NOW,
        attempt,
        responseBody: '{"received":true}',
      };
      setEndpoints((prev) =>
        prev.map((ep) => {
          if (ep.id !== endpoint.id) return ep;
          const volume = [...ep.volume];
          const volumeFailed = [...ep.volumeFailed];
          const idx = volumeFailed.findIndex((f) => f > 0);
          if (idx >= 0) volumeFailed[idx] = (volumeFailed[idx] ?? 1) - 1;
          return {
            ...ep,
            volume,
            volumeFailed,
            deliveries: [
              retried,
              ...ep.deliveries.map((d) =>
                d.id === target.id ? { ...d, resolved: true } : d,
              ),
            ],
          };
        }),
      );
      setSelectedDeliveryByEndpoint((prev) => ({ ...prev, [endpoint.id]: retried.id }));
      setFlashDeliveryId(retried.id);
      setSendingId(null);
      setStatus(
        `${target.event} delivered on attempt ${attempt}. ${endpoint.host} answered 200 in 146 ms.`,
      );
    }, 900);
  };

  const handleTest = () => {
    if (testSending) return;
    setTestSending(true);
    const event = endpoint.events[0] ?? "order.paid";
    setStatus(`Sending a test ${event} event to ${endpoint.host}.`);
    onSendTestEvent?.(endpoint);
    later(() => {
      const testDelivery: WebhookDelivery = {
        id: `evt_${Math.random().toString(16).slice(2, 12)}`,
        event,
        status: 200,
        latencyLabel: "172 ms",
        timeLabel: SAMPLE_NOW,
        attempt: 1,
        test: true,
        responseBody: '{"received":true}',
        payload: {
          id: "evt_test",
          type: event,
          created: 1790087534,
          api_version: endpoint.apiVersion,
          livemode: false,
          data: {
            object: {
              id: "ord_test_4Tq9",
              object: "order",
              customer: "cus_test_Z1",
              amount_total: 2500,
              currency: "usd",
              items: 1,
              shipping: "standard",
            },
          },
        },
      };
      testDelivery.payload = { ...testDelivery.payload, id: testDelivery.id };
      setEndpoints((prev) =>
        prev.map((ep) => {
          if (ep.id !== endpoint.id) return ep;
          const volume = [...ep.volume];
          volume[volume.length - 1] = (volume[volume.length - 1] ?? 0) + 1;
          return { ...ep, volume, deliveries: [testDelivery, ...ep.deliveries] };
        }),
      );
      setSelectedDeliveryByEndpoint((prev) => ({ ...prev, [endpoint.id]: testDelivery.id }));
      setFlashDeliveryId(testDelivery.id);
      setTestSending(false);
      setStatus(`Test event delivered. ${endpoint.host} answered 200 in 172 ms.`);
    }, 900);
  };


  return {
    labels, endpoints, endpoint, delivery, selectedDeliveryId,
    tab, setTab, shellMode, setShellMode, secret, sendingId, testSending,
    flashEndpointId, flashDeliveryId, status, setStatus, countNote,
    selectEndpoint, selectDelivery, handleAdd, handleDone, handleRetry, handleTest,
  };
}
