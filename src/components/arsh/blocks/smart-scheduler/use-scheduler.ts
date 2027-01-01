import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { findScheduleSlots, parseScheduleRequest, SAMPLE_DIRECTORY, SAMPLE_ORGANIZER } from "./data";
import { DEFAULT_LABELS } from "./types";
import type { ScheduleRequest, SlotSuggestion, SmartSchedulerProps } from "./types";

type Phase = "idle" | "reading" | "checking" | "slots" | "draft" | "empty" | "error";
type SendState = "idle" | "sending" | "sent" | "error";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function useSmartScheduler(props: SmartSchedulerProps) {
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...props.labels }), [props.labels]);
  const organizer = props.organizer ?? SAMPLE_ORGANIZER;
  const directory = props.directory ?? SAMPLE_DIRECTORY;
  const timeZone = props.timeZone ?? "ET";
  const meetLink = props.meetLink ?? "meet.google.com/kfq-rvwp-zte";
  const simulated = !props.parse && !props.findSlots && !props.onSend;
  const autoPlay = props.autoPlay ?? simulated;
  const reduced = useReducedMotion();

  const [query, setQuery] = useState(props.defaultQuery ?? "Find 30 min with Maya and Leo next week, mornings");
  const [phase, setPhase] = useState<Phase>("idle");
  const [request, setRequest] = useState<ScheduleRequest | null>(null);
  const [slots, setSlots] = useState<SlotSuggestion[]>([]);
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState<SlotSuggestion | null>(null);
  const [title, setTitle] = useState("");
  const [sendState, setSendState] = useState<SendState>("idle");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const interacted = useRef(false);
  const visible = useRef(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const runId = useRef(0);

  const sampleRun = useCallback(() => {
    const req = parseScheduleRequest(query, directory);
    return { req, found: findScheduleSlots(req, organizer) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, directory, organizer.id]);

  const run = useCallback(async () => {
    const id = ++runId.current;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    if (!query.trim()) {
      setPhase("idle");
      setRequest(null);
      return;
    }
    setPhase("reading");
    setStatus(labels.reading);
    try {
      const req = props.parse ? await props.parse(query, controller.signal) : (await wait(900), parseScheduleRequest(query, directory));
      if (runId.current !== id) return;
      setRequest(req);
      setPhase("checking");
      setStatus(labels.checking.replace("{count}", String(req.people.length + 1)));
      const found = props.findSlots ? await props.findSlots(req, controller.signal) : (await wait(900), findScheduleSlots(req, organizer));
      if (runId.current !== id) return;
      setSlots(found.slice(0, 3));
      setActive(0);
      setPicked(null);
      setSendState("idle");
      setPhase(found.length ? "slots" : "empty");
      const best = found[0];
      setStatus(best ? `${found.length} times found. Best: ${best.day.label}, ${best.start}` : "No time works");
    } catch (e) {
      if (runId.current !== id || controller.signal.aborted) return;
      setError(e instanceof Error ? e.message : "Couldn't read that request.");
      setPhase("error");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, directory, organizer.id, labels]);

  // Reduced motion opens on the ranked times, no loop.
  useEffect(() => {
    if (reduced && phase === "idle" && !interacted.current) {
      const { req, found } = sampleRun();
      setRequest(req);
      setSlots(found);
      setPhase("slots");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => (visible.current = entry?.isIntersecting ?? true), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Simulated loop until the first click or key press in the card.
  useEffect(() => {
    if (!autoPlay || reduced || interacted.current) return;
    let cancelled = false;
    const pause = async (ms: number) => {
      let left = ms;
      while (left > 0 && !cancelled && !interacted.current) {
        await wait(Math.min(250, left));
        if (visible.current && !document.hidden) left -= 250;
      }
    };
    (async () => {
      while (!cancelled && !interacted.current) {
        const { req, found } = sampleRun();
        setPhase("reading");
        setRequest(null);
        await pause(1150);
        if (cancelled || interacted.current) break;
        setRequest(req);
        setSlots(found);
        setPhase("checking");
        await pause(1150);
        if (cancelled || interacted.current) break;
        setPhase("slots");
        setPicked(null);
        setSendState("idle");
        for (const i of [0, 2, 1, 0]) {
          setActive(Math.min(i, found.length - 1));
          await pause(i === 0 && found.length > 1 ? 1500 : 1400);
          if (cancelled || interacted.current) break;
        }
        if (cancelled || interacted.current || !found.length) break;
        setPicked(found[0] ?? null);
        setTitle(labels.syncWith.replace("{names}", req.people.map((p) => p.name.split(" ")[0]).join(" and ")));
        setPhase("draft");
        await pause(1900);
        if (cancelled || interacted.current) break;
        setSendState("sending");
        await pause(900);
        if (cancelled || interacted.current) break;
        setSendState("sent");
        await pause(2300);
        if (cancelled || interacted.current) break;
        setPhase("idle");
        setRequest(null);
        setPicked(null);
        await pause(1700);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay, reduced]);

  const stopAuto = () => {
    interacted.current = true;
  };

  const pick = (slot: SlotSuggestion) => {
    setPicked(slot);
    setSendState("idle");
    setTitle(labels.syncWith.replace("{names}", (request?.people ?? []).map((p) => p.name.split(" ")[0]).join(" and ")));
    setPhase("draft");
    setStatus(`Draft invite for ${slot.day.label}`);
    props.onPick?.(slot);
  };

  const send = async () => {
    if (!picked || !request) return;
    setSendState("sending");
    setStatus("Sending invite");
    try {
      if (props.onSend) {
        const controller = new AbortController();
        await props.onSend({ title, slot: picked, organizer, people: request.people, meetLink, timeZone }, controller.signal);
      } else {
        await wait(900);
      }
      setSendState("sent");
      setStatus(`Invite sent to ${request.people.map((p) => p.name).join(" and ")}.${simulated ? " Demo invite · Nothing sent." : ""}`);
    } catch {
      setSendState("error");
      setStatus(labels.couldntSend);
    }
  };

  const onSlotKeys = (e: React.KeyboardEvent) => {
    if (phase === "draft" && e.key === "Escape") setPhase("slots");
    if (phase !== "slots" || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
    e.preventDefault();
    const next = Math.max(0, Math.min(slots.length - 1, active + (e.key === "ArrowDown" ? 1 : -1)));
    setActive(next);
    rootRef.current?.querySelector<HTMLButtonElement>(`[data-slot="${next}"]`)?.focus();
  };

  return {
    labels, organizer, directory, timeZone, meetLink, simulated, reduced,
    query, setQuery, phase, setPhase, request, slots, active, setActive,
    picked, title, setTitle, sendState, error, status, rootRef, stopAuto,
    run, pick, send, onSlotKeys,
  };
}
