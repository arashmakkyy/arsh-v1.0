import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { defaultRoute, ticketRouterInitialRouted, ticketRouterLanes, ticketRouterSamples } from "./samples";
import {
  DEFAULT_LABELS,
  type RoutedTicket,
  type TicketClassification,
  type TicketMessage,
  type TicketRouterProps,
} from "./types";

type Phase = "classifying" | "labels" | "error" | "caught-up";

function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? "");
}

export function useTicketRouter(props: TicketRouterProps) {
  const { classify, route, reviewThreshold = 0.7, speed = 1, onRoute, onReview, onError } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const simulated = !classify;
  const tickets = props.tickets ?? ticketRouterSamples;
  const lanes = props.lanes ?? ticketRouterLanes;
  const loop = props.loop ?? !props.tickets;

  const [pausedInner, setPausedInner] = useState(props.defaultPaused ?? false);
  const paused = props.paused ?? pausedInner;
  const [index, setIndex] = useState(0);
  const [pass, setPass] = useState(0);
  const [phase, setPhase] = useState<Phase>("classifying");
  const [result, setResult] = useState<TicketClassification | null>(null);
  const [errorText, setErrorText] = useState("");
  const [routed, setRouted] = useState<RoutedTicket[]>(
    () => props.initialRouted ?? (props.tickets ? [] : ticketRouterInitialRouted),
  );
  const [counts, setCounts] = useState<Record<string, number>>(() =>
    Object.fromEntries(lanes.map((l) => [l.id, l.count ?? 0])),
  );
  const [routedToday, setRoutedToday] = useState(() =>
    lanes.reduce((sum, l) => sum + (l.count ?? 0), 0),
  );
  const [announcement, setAnnouncement] = useState("");
  const [inView, setInView] = useState(true);
  const rootRef = useRef<HTMLElement>(null);
  const attempts = useRef<Record<string, number>>({});
  const rr = useRef<Record<string, number>>({});

  const current: TicketMessage | undefined = tickets[index];
  const reviewLane = lanes.find((l) => l.review) ?? lanes[lanes.length - 1]!;
  const laneLabel = useCallback(
    (id: string) => lanes.find((l) => l.id === id)?.label ?? id,
    [lanes],
  );

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(e?.isIntersecting ?? false), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const nextAssignee = useCallback(
    (laneId: string) => {
      const lane = lanes.find((l) => l.id === laneId);
      if (!lane || lane.assignees.length === 0) return undefined;
      const n = rr.current[laneId] ?? 0;
      rr.current[laneId] = n + 1;
      return lane.assignees[n % lane.assignees.length];
    },
    [lanes],
  );

  const land = useCallback(
    (ticket: TicketMessage, classification: TicketClassification) => {
      const picked = route ? route(ticket, classification) : defaultRoute(classification.intent);
      const known = lanes.some((l) => l.id === picked && !l.review);
      const suggested = known ? picked : (lanes.find((l) => !l.review)?.id ?? picked);
      const low = classification.confidence < reviewThreshold;
      const laneId = low ? reviewLane.id : suggested;
      const entry: RoutedTicket = {
        ticket, classification, lane: laneId,
        assignee: low ? undefined : nextAssignee(laneId),
        suggestedLane: low ? suggested : undefined,
      };
      setRouted((prev) => [entry, ...prev].slice(0, 80));
      setCounts((prev) => ({ ...prev, [laneId]: (prev[laneId] ?? 0) + 1 }));
      setRoutedToday((n) => n + 1);
      const suffix = simulated ? labels.simulatedSuffix : "";
      setAnnouncement(
        (low
          ? fill(labels.reviewAnnouncement, { subject: ticket.subject, lane: laneLabel(laneId) })
          : fill(labels.routedAnnouncement, {
              subject: ticket.subject, lane: laneLabel(laneId), assignee: entry.assignee ?? "",
            })) + suffix,
      );
      onRoute?.(entry);
    },
    [route, lanes, reviewThreshold, reviewLane, nextAssignee, simulated, labels, laneLabel, onRoute],
  );

  // Classification + landing timers. One at a time; cancelled on pause/off-screen.
  useEffect(() => {
    if (paused || !inView || !current || phase === "caught-up") return;
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (ms: number, fn: () => void) => {
      timers.push(setTimeout(() => { if (!cancelled) fn(); }, ms / speed));
    };
    if (phase === "classifying") {
      const controller = new AbortController();
      const run = async () => {
        try {
          let classification: TicketClassification;
          if (classify) {
            classification = await classify(current, { signal: controller.signal });
          } else {
            await new Promise((r) => later(950, () => r(undefined)));
            if (cancelled) return;
            const attempt = (attempts.current[current.id] ?? 0) + 1;
            attempts.current[current.id] = attempt;
            if (current.sample?.failFirst && attempt === 1) throw new Error(labels.errorFallback);
            classification = current.sample ?? { intent: "Billing", sentiment: "Neutral", confidence: 0.9 };
          }
          if (cancelled) return;
          setResult(classification);
          setPhase("labels");
        } catch (err) {
          if (cancelled || controller.signal.aborted) return;
          setErrorText(err instanceof Error && err.message ? err.message : labels.errorFallback);
          setPhase("error");
          setAnnouncement(fill(labels.failedAnnouncement, { subject: current.subject }));
          onError?.(current, err);
        }
      };
      void run();
      return () => { cancelled = true; controller.abort(); timers.forEach(clearTimeout); };
    }
    if (phase === "labels" && result) {
      later(1150, () => {
        land(current, result);
        setResult(null);
        if (index + 1 < tickets.length) {
          setIndex(index + 1);
          setPhase("classifying");
        } else if (loop) {
          setPass((p) => p + 1);
          setIndex(0);
          setPhase("classifying");
        } else {
          setPhase("caught-up");
        }
      });
    }
    if (phase === "error" && simulated) {
      later(2400, () => setPhase("classifying"));
    }
    return () => { cancelled = true; timers.forEach(clearTimeout); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, index, paused, inView, current?.id, speed]);

  const togglePause = () => {
    const next = !paused;
    if (props.paused === undefined) setPausedInner(next);
    props.onPausedChange?.(next);
    setAnnouncement(next ? labels.pausedAnnouncement : labels.resumedAnnouncement);
  };

  const confirmReview = (row: RoutedTicket) => {
    const target = row.suggestedLane ?? lanes.find((l) => !l.review)?.id ?? row.lane;
    const assignee = nextAssignee(target);
    setRouted((prev) =>
      prev.map((r) => (r === row ? { ...r, lane: target, assignee, suggestedLane: undefined } : r)),
    );
    setCounts((prev) => ({
      ...prev,
      [row.lane]: Math.max(0, (prev[row.lane] ?? 0) - 1),
      [target]: (prev[target] ?? 0) + 1,
    }));
    setAnnouncement(
      fill(labels.movedAnnouncement, {
        subject: row.ticket.subject, lane: laneLabel(target), assignee: assignee ?? "",
      }) + (simulated ? labels.simulatedSuffix : ""),
    );
    onReview?.({ ...row, lane: target, assignee }, target);
  };

  const sendToReview = () => {
    if (!current) return;
    const classification = result ?? { intent: "", sentiment: "", confidence: 0 };
    const entry: RoutedTicket = {
      ticket: current, classification, lane: reviewLane.id,
      suggestedLane: lanes.find((l) => !l.review)?.id,
    };
    setRouted((prev) => [entry, ...prev].slice(0, 80));
    setCounts((prev) => ({ ...prev, [reviewLane.id]: (prev[reviewLane.id] ?? 0) + 1 }));
    setRoutedToday((n) => n + 1);
    setResult(null);
    if (index + 1 < tickets.length) { setIndex(index + 1); setPhase("classifying"); }
    else if (loop) { setPass((p) => p + 1); setIndex(0); setPhase("classifying"); }
    else setPhase("caught-up");
  };

  const targetLaneId = useMemo(() => {
    if (phase !== "labels" || !result || !current) return null;
    if (result.confidence < reviewThreshold) return reviewLane.id;
    const picked = route ? route(current, result) : defaultRoute(result.intent);
    return lanes.some((l) => l.id === picked && !l.review)
      ? picked
      : (lanes.find((l) => !l.review)?.id ?? null);
  }, [phase, result, current, reviewThreshold, reviewLane, route, lanes]);

  const low = result !== null && result.confidence < reviewThreshold;

  return {
    labels, lanes, paused, phase, result, errorText, routed, counts, routedToday,
    announcement, rootRef, current, reviewLane, laneLabel, togglePause, confirmReview,
    sendToReview, setPhase, targetLaneId, low, pass, rr, reviewThreshold,
  };
}
