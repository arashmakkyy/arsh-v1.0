import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { meetingSummarySample } from "./samples";
import type { SendState } from "./send";
import {
  DEFAULT_LABELS,
  type MeetingActionItem,
  type MeetingPoint,
  type MeetingSendTarget,
  type MeetingSummaryProps,
  type MeetingSummaryStatus,
} from "./types";

export const wordsOf = (text: string) => text.split(/\s+/).filter(Boolean);

export function useMeetingSummary(props: MeetingSummaryProps) {
  const {
    meeting = meetingSummarySample,
    status: controlledStatus,
    error,
    autoPlay = true,
    streamIn = true,
    model = { name: "Claude Sonnet 5.5" },
    sendTargets = ["linear", "notion"],
    onSend,
    onActionItemChange,
    onRegenerate,
  } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<MeetingSummaryStatus>(
    controlledStatus ?? (autoPlay ? "summarizing" : "ready"),
  );
  const status = controlledStatus ?? phase;
  const [revealed, setRevealed] = useState(0);
  const [openQuote, setOpenQuote] = useState<string | null>(null);
  const [done, setDone] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(meeting.actionItems.map((i) => [i.id, Boolean(i.done)])),
  );
  const [sends, setSends] = useState<Record<string, SendState>>({});
  const [announce, setAnnounce] = useState("");
  const [copied, setCopied] = useState(false);
  const touched = useRef(false);
  const controllers = useRef(new Map<string, AbortController>());
  const refSeq = useRef(141);

  const allPoints = useMemo(
    () => [...meeting.summary, ...meeting.decisions, ...meeting.actionItems],
    [meeting],
  );
  const totalWords = useMemo(
    () => allPoints.reduce((n, p) => n + wordsOf(p.text).length, 0),
    [allPoints],
  );
  const streaming = status === "ready" && streamIn && !reduced && revealed < totalWords;
  const empty =
    status === "ready" &&
    meeting.summary.length + meeting.decisions.length + meeting.actionItems.length === 0;
  const doneCount = meeting.actionItems.filter((i) => done[i.id]).length;
  const attendeeById = useMemo(
    () => new Map(meeting.attendees.map((a, i) => [a.id, { a, i }])),
    [meeting],
  );


  useEffect(() => {
    if (controlledStatus || !autoPlay) return;
    const el = rootRef.current;
    if (!el) return;
    let timer: number | undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          setAnnounce(labels.summarizing);
          timer = window.setTimeout(() => setPhase("ready"), reduced ? 60 : 1000);
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [controlledStatus, autoPlay, reduced]);

  useEffect(() => {
    if (status !== "ready") return;
    if (!streamIn || reduced) {
      setRevealed(totalWords);
      return;
    }
    const id = window.setInterval(() => {
      setRevealed((n) => {
        const next = n + 3 + Math.floor(Math.random() * 6);
        if (next >= totalWords) window.clearInterval(id);
        return Math.min(next, totalWords);
      });
    }, 34);
    return () => window.clearInterval(id);
  }, [status, streamIn, reduced, totalWords]);

  useEffect(() => {
    if (status === "ready" && !streaming && !empty) {
      setAnnounce(
        `Summary ready: ${meeting.summary.length} points, ${meeting.decisions.length} decisions, ${meeting.actionItems.length} action items`,
      );
    }
  }, [status, streaming]);

  const send = useCallback(
    async (item: MeetingActionItem, target: MeetingSendTarget) => {
      const key = `${item.id}:${target}`;
      const controller = new AbortController();
      controllers.current.set(key, controller);
      setSends((s) => ({ ...s, [key]: { kind: "sending" } }));
      try {
        const result = onSend
          ? await onSend(item, target, controller.signal)
          : await new Promise<{ reference?: string; url?: string }>((resolve) =>
              window.setTimeout(
                () =>
                  resolve(
                    target === "linear"
                      ? { reference: `PRC-${refSeq.current++}` }
                      : {},
                  ),
                900,
              ),
            );
        if (controller.signal.aborted) return;
        setSends((s) => ({
          ...s,
          [key]: { kind: "sent", reference: result?.reference, url: result?.url },
        }));
        setAnnounce(
          `Sent "${item.text}" to ${labels.targetNames[target]}${result?.reference ? ` as ${result.reference}` : ""}.${onSend ? "" : " Simulated, nothing was sent."}`,
        );
      } catch {
        if (!controller.signal.aborted) {
          setSends((s) => ({ ...s, [key]: { kind: "failed" } }));
          setAnnounce(`Couldn't send "${item.text}" to ${labels.targetNames[target]}.`);
        }
      }
    },
    [onSend, labels.targetNames],
  );

  useEffect(() => {
    if (controlledStatus || status !== "ready" || streaming || touched.current) return;
    const [first, second] = meeting.actionItems;
    if (!first || !second) return;
    const t1 = window.setTimeout(() => {
      if (!touched.current) void send(first, "linear");
    }, 5000);
    const t2 = window.setTimeout(() => {
      if (!touched.current) {
        setDone((d) => ({ ...d, [second.id]: true }));
        onActionItemChange?.(second, true);
      }
    }, 6500);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [status, streaming]);

  useEffect(
    () => () => controllers.current.forEach((c) => c.abort()),
    [],
  );

  const regenerate = () => {
    touched.current = true;
    controllers.current.forEach((c) => c.abort());
    controllers.current.clear();
    setSends({});
    setOpenQuote(null);
    onRegenerate?.();
    if (!controlledStatus) {
      setRevealed(0);
      setPhase("summarizing");
      window.setTimeout(() => setPhase("ready"), reduced ? 60 : 1000);
    }
  };

  const toggleDone = (item: MeetingActionItem) => {
    const next = !done[item.id];
    setDone((d) => ({ ...d, [item.id]: next }));
    onActionItemChange?.(item, next);
    setAnnounce(next ? `Done: ${item.text}` : `Reopened: ${item.text}`);
  };

  const copyNotes = async () => {
    const lines = [
      `# ${meeting.title}`,
      "",
      `## ${labels.summary}`,
      ...meeting.summary.map((p) => `- ${p.text}`),
      "",
      `## ${labels.decisions}`,
      ...meeting.decisions.map((p) => `- ${p.text}`),
      "",
      `## ${labels.actionItems}`,
      ...meeting.actionItems.map((i) => `- [${done[i.id] ? "x" : " "}] ${i.text}`),
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setAnnounce("Notes copied as Markdown.");
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setAnnounce("Couldn't copy the notes.");
    }
  };

  const pointDone = (point: MeetingPoint) => {
    const idx = allPoints.indexOf(point);
    const before = allPoints
      .slice(0, idx + 1)
      .reduce((n, p) => n + wordsOf(p.text).length, 0);
    return revealed >= before;
  };

  return {
    meeting, labels, reduced, rootRef, status, error, model, sendTargets,
    revealed, openQuote, setOpenQuote, done, sends, announce, copied,
    touched, streaming, empty, doneCount, attendeeById, send, regenerate,
    toggleDone, copyNotes, pointDone,
  };
}

export type MeetingSummaryState = ReturnType<typeof useMeetingSummary>;
