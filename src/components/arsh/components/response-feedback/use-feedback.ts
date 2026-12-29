import { useCallback, useEffect, useRef, useState } from "react";
import type {
  FeedbackActionsProps,
  FeedbackEvent,
  FeedbackRating,
  ResponseFeedbackLabels,
} from "./types";

export type PanelPhase = "closed" | "form" | "sending" | "thanks" | "error";

const DEFAULT_NEGATIVE = ["Inaccurate", "Not helpful", "Too long", "Unsafe", "Other"];
const DEFAULT_POSITIVE = ["Accurate", "Easy to follow", "Good examples", "Saved me time"];

export function useFeedback(props: FeedbackActionsProps, labels: ResponseFeedbackLabels) {
  const negativeReasons = props.negativeReasons ?? DEFAULT_NEGATIVE;
  const positiveReasons = props.positiveReasons ?? DEFAULT_POSITIVE;
  const [internalRating, setInternalRating] = useState<FeedbackRating>(
    props.defaultRating ?? null,
  );
  const rating = props.rating !== undefined ? props.rating : internalRating;
  const [phase, setPhase] = useState<PanelPhase>("closed");
  const [reasons, setReasons] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const thanksFocusRef = useRef(false);
  const propsRef = useRef(props);
  propsRef.current = props;

  const abortPending = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    window.clearTimeout(timerRef.current);
  }, []);

  useEffect(() => abortPending, [abortPending]);

  const send = useCallback(
    async (event: FeedbackEvent): Promise<boolean> => {
      const { onFeedback } = propsRef.current;
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      if (!onFeedback) {
        await new Promise<void>((resolve) => {
          timerRef.current = window.setTimeout(resolve, 450);
        });
        return !controller.signal.aborted;
      }
      try {
        await onFeedback(event, { signal: controller.signal });
        return !controller.signal.aborted;
      } catch {
        return false;
      }
    },
    [],
  );

  const close = useCallback(() => {
    abortPending();
    setPhase("closed");
  }, [abortPending]);

  const pressThumb = useCallback(
    (next: "up" | "down") => {
      const p = propsRef.current;
      if (p.disabled) return;
      abortPending();
      const cleared = rating === next;
      const value: FeedbackRating = cleared ? null : next;
      if (p.rating === undefined) setInternalRating(value);
      p.onRatingChange?.(value);
      setReasons([]);
      setComment("");
      if (cleared) {
        setPhase("closed");
        setAnnouncement(labels.cleared);
      } else if (next === "down") {
        setPhase("form");
        setAnnouncement(labels.markedBad);
      } else if (positiveReasons.length > 0) {
        setPhase("form");
        setAnnouncement(labels.markedGood);
      } else {
        setPhase("closed");
        setAnnouncement(labels.markedGood);
      }
      void send({
        messageId: p.messageId,
        rating: value,
        stage: "rating",
        reasons: [],
        comment: "",
      });
    },
    [abortPending, labels, positiveReasons.length, rating, send],
  );

  const toggleReason = useCallback((reason: string) => {
    setReasons((prev) =>
      prev.includes(reason) ? prev.filter((r) => r !== reason) : [...prev, reason],
    );
  }, []);

  const submit = useCallback(
    async (fromKeyboard: boolean) => {
      const p = propsRef.current;
      if (!rating || phase === "sending") return;
      thanksFocusRef.current = fromKeyboard;
      setPhase("sending");
      setAnnouncement(labels.sending);
      const ok = await send({
        messageId: p.messageId,
        rating,
        stage: "details",
        reasons,
        comment: comment.trim(),
      });
      if (abortRef.current?.signal.aborted) return;
      if (!ok) {
        setPhase("error");
        setAnnouncement(labels.errorAnnouncement);
        return;
      }
      setPhase("thanks");
      const thanks =
        typeof p.thanksMessage === "string"
          ? p.thanksMessage
          : p.onFeedback
            ? labels.realThanks
            : labels.simulatedThanks;
      setAnnouncement(
        `${labels.thanksTitle}. ${thanks}${p.onFeedback ? "" : ` ${labels.simulatedNote}`}`,
      );
      timerRef.current = window.setTimeout(() => {
        setPhase("closed");
        setReasons([]);
        setComment("");
      }, p.thanksDuration ?? 1600);
    },
    [comment, labels, phase, rating, reasons, send],
  );

  return {
    rating,
    phase,
    reasons,
    comment,
    setComment,
    announcement,
    negativeReasons,
    positiveReasons,
    pressThumb,
    toggleReason,
    submit,
    close,
    thanksFocusRef,
  };
}
