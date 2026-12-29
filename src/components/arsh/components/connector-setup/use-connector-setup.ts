import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { formatCount, simulateConnect, simulateDisconnect } from "./simulate";
import type { Connector, ConnectorSetupProps, RowState } from "./types";
export const idleRow = (): RowState => ({ phase: "idle", synced: 0 });
const idle = idleRow;
export function useConnectorSetup({
  connectors,
  connected,
  defaultConnected,
  onConnectedChange,
  connect,
  disconnect,
  onConnect,
  onDisconnect,
  autoPlay,
  usingSamples,
}: {
  connectors: Connector[];
  connected?: string[];
  defaultConnected?: string[];
  onConnectedChange?: ConnectorSetupProps["onConnectedChange"];
  connect?: ConnectorSetupProps["connect"];
  disconnect?: ConnectorSetupProps["disconnect"];
  onConnect?: ConnectorSetupProps["onConnect"];
  onDisconnect?: ConnectorSetupProps["onDisconnect"];
  autoPlay?: boolean;
  usingSamples: boolean;
}) {
  const simulated = !connect;
  const playAuto = autoPlay ?? (usingSamples && simulated);
  const reduced = useReducedMotion();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [dialogId, setDialogId] = useState<string | null>(null);
  const [disconnectId, setDisconnectId] = useState<string | null>(null);
  const [disconnectBusy, setDisconnectBusy] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const attempts = useRef(new Map<string, number>());
  const controllers = useRef(new Map<string, AbortController>());
  const rootRef = useRef<HTMLElement>(null);
  const interacted = useRef(false);
  const initialConnected = useMemo(
    () => connected ?? defaultConnected ?? (usingSamples ? ["github", "google-drive"] : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const [states, setStates] = useState<Record<string, RowState>>(() =>
    Object.fromEntries(
      connectors.map((c) => [
        c.id,
        initialConnected.includes(c.id)
          ? {
              phase: "connected" as const,
              synced: c.sync?.count ?? 0,
              account: c.account ?? c.host,
              scopes: c.scopes,
              syncedLabel: "Synced 12 min ago",
            }
          : idle(),
      ]),
    ),
  );
  useEffect(() => {
    if (!connected) return;
    setStates((prev) => {
      const next = { ...prev };
      for (const c of connectors) {
        const isConnected = connected.includes(c.id);
        const phase = next[c.id]?.phase ?? "idle";
        if (isConnected && phase === "idle") {
          next[c.id] = {
            phase: "connected",
            synced: c.sync?.count ?? 0,
            account: c.account ?? c.host,
            scopes: c.scopes,
            syncedLabel: "Synced 12 min ago",
          };
        } else if (!isConnected && phase === "connected") {
          next[c.id] = idle();
        }
      }
      return next;
    });
  }, [connected, connectors]);
  useEffect(() => {
    const map = controllers.current;
    return () => map.forEach((controller) => controller.abort());
  }, []);
  const patch = useCallback((id: string, update: Partial<RowState>) => {
    setStates((prev) => ({ ...prev, [id]: { ...(prev[id] ?? idle()), ...update } }));
  }, []);
  const connectedIds = connectors
    .filter((c) => states[c.id]?.phase === "connected")
    .map((c) => c.id);
  const runConnect = useCallback(
    async (connector: Connector) => {
      controllers.current.get(connector.id)?.abort();
      const controller = new AbortController();
      controllers.current.set(connector.id, controller);
      patch(connector.id, { phase: "authorizing", synced: 0, error: undefined });
      setAnnouncement(
        `Connecting ${connector.name}.${simulated ? " Simulated, nothing was sent." : ""}`,
      );
      try {
        const report = (update: { phase?: "authorizing" | "syncing"; synced?: number }) =>
          patch(connector.id, {
            phase: update.phase ?? "syncing",
            ...(update.synced !== undefined ? { synced: update.synced } : {}),
          });
        const result =
          (await (connect
            ? connect(connector, { signal: controller.signal, report })
            : simulateConnect(connector, attempts.current, {
                signal: controller.signal,
                report,
              }))) ?? {};
        const synced = result.synced ?? connector.sync?.count ?? 0;
        patch(connector.id, {
          phase: "connected",
          synced,
          account: result.account ?? connector.account ?? connector.host,
          scopes: result.scopes ?? connector.scopes,
          syncedLabel: "Synced just now",
          error: undefined,
        });
        setDialogId((current) => (current === connector.id ? null : current));
        setExpandedId(connector.id);
        setAnnouncement(
          `${connector.name} connected. ${formatCount(synced)} ${connector.sync?.noun ?? "items"} synced.${
            simulated ? " Simulated, nothing was sent." : ""
          }`,
        );
        onConnect?.(connector, { ...result, synced });
        onConnectedChange?.([...connectedIds.filter((id) => id !== connector.id), connector.id]);
      } catch (error) {
        if (controller.signal.aborted) {
          patch(connector.id, idle());
          setAnnouncement(
            `${connector.name} connection cancelled.${
              simulated ? " Simulated, nothing was sent." : ""
            }`,
          );
          return;
        }
        const message = error instanceof Error ? error.message : "Connection failed";
        patch(connector.id, { phase: "error", error: message });
        setAnnouncement(
          `${connector.name} failed to connect: ${message}.${
            simulated ? " Simulated, nothing was sent." : ""
          }`,
        );
      }
    },
    [connect, connectedIds, onConnect, onConnectedChange, patch, simulated],
  );
  const cancelConnect = useCallback(
    (connector: Connector) => {
      controllers.current.get(connector.id)?.abort();
      setDialogId((current) => (current === connector.id ? null : current));
      if (states[connector.id]?.phase === "error") patch(connector.id, idle());
    },
    [patch, states],
  );
  const runDisconnect = useCallback(
    async (connector: Connector) => {
      const controller = new AbortController();
      controllers.current.set(connector.id, controller);
      setDisconnectBusy(true);
      try {
        if (disconnect) await disconnect(connector, { signal: controller.signal });
        else await simulateDisconnect(controller.signal);
        patch(connector.id, idle());
        setExpandedId((current) => (current === connector.id ? null : current));
        setDisconnectId(null);
        setAnnouncement(
          `${connector.name} disconnected.${simulated ? " Simulated, nothing was sent." : ""}`,
        );
        onDisconnect?.(connector);
        onConnectedChange?.(connectedIds.filter((id) => id !== connector.id));
      } finally {
        setDisconnectBusy(false);
      }
    },
    [connectedIds, disconnect, onConnectedChange, onDisconnect, patch, simulated],
  );
  // Scripted run: Slack, then Salesforce admin-approval + retry; stops on interaction.
  useEffect(() => {
    if (!playAuto || reduced) return;
    const root = rootRef.current;
    if (!root) return;
    let timers: ReturnType<typeof setTimeout>[] = [];
    let started = false;
    const stop = () => {
      interacted.current = true;
      timers.forEach(clearTimeout);
      timers = [];
    };
    const later = (ms: number, fn: () => void) => {
      timers.push(
        setTimeout(() => {
          if (!interacted.current) fn();
        }, ms),
      );
    };
    const byId = (id: string) => connectors.find((c) => c.id === id);
    const observer = new IntersectionObserver(
      (entries) => {
        if (started || !entries.some((entry) => entry.isIntersecting)) return;
        started = true;
        const slack = byId("slack");
        const salesforce = byId("salesforce");
        if (!slack || !salesforce) return;
        later(900, () => setDialogId("slack"));
        later(1900, () => void runConnect(slack));
        later(5600, () => {
          setExpandedId(null);
          setDialogId("salesforce");
        });
        later(6600, () => void runConnect(salesforce));
        later(8200, () => void runConnect(salesforce));
        later(11800, () => setExpandedId(null));
      },
      { threshold: 0.35 },
    );
    observer.observe(root);
    root.addEventListener("pointerdown", stop);
    root.addEventListener("keydown", stop);
    return () => {
      observer.disconnect();
      root.removeEventListener("pointerdown", stop);
      root.removeEventListener("keydown", stop);
      timers.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return {
    states, connectedIds, expandedId, setExpandedId, dialogId, setDialogId,
    disconnectId, setDisconnectId, disconnectBusy, announcement, rootRef,
    runConnect, cancelConnect, runDisconnect,
  };
}
