import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { initialTelemetry, stepTelemetry, type UnitTelemetry } from "./telemetry";
import type { RequiredLabels, ServerRackLiveStatus, ServerRackProps, ServerRackUnit } from "./types";

interface Override {
  status: "healthy" | "error";
  forProp: string;
  recoveredAt: number;
}

export function useRack(props: ServerRackProps, units: ServerRackUnit[], labels: RequiredLabels) {
  const controlled = props.openId !== undefined;
  const [openState, setOpenState] = useState<string | null>(null);
  const openId = controlled ? (props.openId ?? null) : openState;
  const [overrides, setOverrides] = useState<Record<string, Override>>({});
  const [restarting, setRestarting] = useState<Record<string, number>>({});
  const [announce, setAnnounce] = useState("");
  const [tick, setTick] = useState(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const autoOpened = useRef(false);
  const timers = useRef<number[]>([]);

  const statusOf = useCallback(
    (unit: ServerRackUnit): ServerRackLiveStatus => {
      if (restarting[unit.id]) return "restarting";
      const o = overrides[unit.id];
      if (o && o.forProp === (unit.status ?? "healthy")) return o.status;
      return unit.status ?? "healthy";
    },
    [overrides, restarting],
  );

  const [telemetry, setTelemetry] = useState<Record<string, UnitTelemetry>>(() =>
    Object.fromEntries(units.map((u) => [u.id, initialTelemetry(u, u.status ?? "healthy")])),
  );

  const setOpen = useCallback(
    (id: string | null) => {
      if (!controlled) setOpenState(id);
      props.onOpenChange?.(id);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [controlled, props.onOpenChange],
  );

  // Slide the default unit out a moment after the rack first scrolls into view.
  useEffect(() => {
    if (controlled || autoOpened.current) return;
    const target =
      props.defaultOpenId === undefined
        ? (units.find((u) => (u.status ?? "healthy") === "error")?.id ?? null)
        : props.defaultOpenId;
    if (!target) return;
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      autoOpened.current = true;
      setOpenState(target);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !autoOpened.current) {
          autoOpened.current = true;
          io.disconnect();
          timers.current.push(window.setTimeout(() => setOpenState(target), 650));
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controlled]);

  // Telemetry clock.
  useEffect(() => {
    if (props.paused) return;
    const ms = 500 / Math.max(0.1, props.speed ?? 1);
    const id = window.setInterval(() => setTick((t) => t + 1), ms);
    return () => window.clearInterval(id);
  }, [props.paused, props.speed]);

  useEffect(() => {
    if (tick === 0) return;
    setTelemetry((prev) => {
      const next: Record<string, UnitTelemetry> = {};
      for (const unit of units) {
        const status = statusOf(unit);
        const started = restarting[unit.id];
        const phase = started ? Math.min(1, (Date.now() - started) / (props.restartDuration ?? 2800)) : 1;
        next[unit.id] = stepTelemetry(prev[unit.id] ?? initialTelemetry(unit, status), unit, status, tick, phase);
      }
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  // Announce faults raised through props.
  const prevStatus = useRef<Record<string, string>>({});
  useEffect(() => {
    for (const unit of units) {
      const status = statusOf(unit);
      const prev = prevStatus.current[unit.id];
      if (prev && prev !== "error" && status === "error") {
        setAnnounce(`${unit.name} reports a fault.${unit.issue ? ` ${unit.issue}` : ""}`);
      }
      prevStatus.current[unit.id] = status;
    }
  }, [units, statusOf]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const healthyCount = useMemo(
    () => units.filter((u) => statusOf(u) === "healthy").length,
    [units, statusOf],
  );

  const powerCycle = useCallback(
    (unit: ServerRackUnit) => {
      if (restarting[unit.id]) return;
      props.onPowerCycle?.(unit);
      props.onStatusChange?.(unit.id, "restarting");
      setAnnounce(`Restarting ${unit.name}.`);
      setRestarting((r) => ({ ...r, [unit.id]: Date.now() }));
      const duration = props.restartDuration ?? 2800;
      timers.current.push(
        window.setTimeout(() => {
          setRestarting((r) => {
            const next = { ...r };
            delete next[unit.id];
            return next;
          });
          setOverrides((o) => ({
            ...o,
            [unit.id]: { status: "healthy", forProp: unit.status ?? "healthy", recoveredAt: Date.now() },
          }));
          props.onStatusChange?.(unit.id, "healthy");
          const healthy = units.filter((u) => u.id === unit.id || statusOf(u) === "healthy").length;
          setAnnounce(
            healthy === units.length
              ? `${unit.name} is back online. ${labels.allHealthy(units.length)}.`
              : `${unit.name} is back online. ${labels.healthy(healthy, units.length)}.`,
          );
        }, duration),
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [restarting, units, statusOf, labels],
  );

  const noteFor = useCallback(
    (unit: ServerRackUnit): string => {
      const status = statusOf(unit);
      if (status === "restarting") return labels.booting;
      if (status === "error") return unit.issue ?? labels.fault;
      const o = overrides[unit.id];
      if (o) {
        const secs = Math.max(1, Math.round((Date.now() - o.recoveredAt) / 1000));
        if (secs <= 3) return labels.backOnline;
        if (secs <= 90) return labels.upSeconds(secs);
      }
      return unit.uptimeDays != null ? labels.uptime(unit.uptimeDays) : labels.backOnline;
    },
    [statusOf, overrides, labels],
  );

  return {
    rootRef,
    openId,
    setOpen,
    statusOf,
    telemetry,
    announce,
    healthyCount,
    powerCycle,
    noteFor,
  };
}
