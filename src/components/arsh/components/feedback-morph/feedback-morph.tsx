import { useCallback, useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { defaultFeedbackMoods } from "./moods";
import { PillIcon, SuccessCheck, useMeasuredSize } from "./faces";
import type { FaceSize } from "./faces";
import { FeedbackPanel } from "./panel";
import { DEFAULT_FEEDBACK_LABELS } from "./types";
import type { FeedbackMorphProps } from "./types";

type Face = "pill" | "panel" | "success";

const FALLBACK: Record<Face, FaceSize> = {
  pill: { width: 151, height: 38 },
  panel: { width: 352, height: 278 },
  success: { width: 229, height: 38 },
};

export function FeedbackMorph({
  label = "Send feedback",
  title = "How is it going?",
  moods = defaultFeedbackMoods,
  placeholder = "Tell us what you think",
  maxLength = 500,
  successLabel = "Thanks, we read every note",
  onSubmit,
  resetAfter = 3200,
  side = "bottom",
  align = "center",
  labels: labelOverrides,
  className,
}: FeedbackMorphProps) {
  const labels = { ...DEFAULT_FEEDBACK_LABELS, ...labelOverrides };
  const reduced = useReducedMotion() ?? false;
  const titleId = useId();
  const [face, setFace] = useState<Face>("pill");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);
  const [hint, setHint] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [mood, setMood] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [shakeKey, setShakeKey] = useState(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const pillButtonRef = useRef<HTMLButtonElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const resetTimer = useRef<number | undefined>(undefined);
  const pill = useMeasuredSize();
  const panel = useMeasuredSize();
  const success = useMeasuredSize();

  const sizes: Record<Face, FaceSize> = {
    pill: pill.size ?? FALLBACK.pill,
    panel: panel.size ?? FALLBACK.panel,
    success: success.size ?? FALLBACK.success,
  };
  const current = sizes[face];
  const morph = pickTransition(reduced, motionTokens.spring.gentle);
  const fade = (active: boolean) => ({
    opacity: active ? 1 : 0,
    transition: reduced
      ? { duration: 0.12 }
      : { duration: active ? 0.22 : 0.12, delay: active ? 0.1 : 0 },
  });

  const close = useCallback(() => {
    setFace("pill");
    setHint(false);
    pillButtonRef.current?.focus();
  }, []);

  const open = () => {
    setFace("panel");
    window.setTimeout(() => dialogRef.current?.focus(), reduced ? 0 : 260);
  };

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  useEffect(() => {
    if (face !== "panel") return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setFace("pill");
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [face, close]);

  const send = async () => {
    if (sending) return;
    if (mood === null && message.trim().length === 0) {
      setHint(true);
      setAnnouncement(labels.emptyAnnouncement);
      setShakeKey((key) => key + 1);
      return;
    }
    setHint(false);
    setError(false);
    setSending(true);
    setAnnouncement(labels.sendingAnnouncement);
    try {
      await onSubmit?.({ mood, message: message.trim() });
      setSending(false);
      setFace("success");
      setAnnouncement(successLabel);
      resetTimer.current = window.setTimeout(() => {
        setFace("pill");
        setMood(null);
        setMessage("");
      }, resetAfter);
    } catch {
      setSending(false);
      setError(true);
      setAnnouncement(labels.errorAnnouncement);
    }
  };

  const anchorClass =
    align === "center"
      ? "start-1/2 -translate-x-1/2 rtl:translate-x-1/2"
      : align === "start"
        ? "start-0"
        : "end-0";
  const verticalClass = side === "bottom" ? "top-0" : "bottom-0";
  const faceClass = `absolute ${verticalClass} ${anchorClass}`;

  return (
    <div
      ref={rootRef}
      className={`relative inline-block [--fm-accent:var(--accent)] dark:[--fm-accent:oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] ${className ?? ""}`}
      style={{ width: sizes.pill.width, height: sizes.pill.height }}
    >
      <motion.div
        aria-hidden="true"
        className={`absolute ${verticalClass} ${anchorClass} bg-surface/85 backdrop-blur-[24px] backdrop-saturate-[1.6]`}
        initial={false}
        animate={{
          width: current.width,
          height: current.height,
          borderRadius: face === "panel" ? 20 : current.height / 2,
          boxShadow:
            face === "panel"
              ? "0 16px 36px -10px color-mix(in oklab, var(--foreground) 16%, transparent), 0 2px 6px -2px color-mix(in oklab, var(--foreground) 5%, transparent), inset 0 0 0 1px var(--border)"
              : "var(--shadow-resting), inset 0 0 0 1px var(--border)",
        }}
        transition={morph}
      />

      <motion.div
        ref={pill.ref}
        className={faceClass}
        initial={false}
        animate={fade(face === "pill")}
        style={{ pointerEvents: face === "pill" ? "auto" : "none" }}
        inert={face !== "pill"}
      >
        <button
          ref={pillButtonRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={face === "panel"}
          onClick={open}
          className="flex h-[38px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full ps-4 pe-[18px] text-[13px] font-medium leading-[19px] text-foreground outline-none transition-colors hover:bg-surface-muted/60 focus-visible:ring-2 focus-visible:ring-[color-mix(in_oklab,var(--accent)_45%,transparent)] max-[480px]:h-11"
        >
          <PillIcon />
          <bdi>{label}</bdi>
        </button>
      </motion.div>

      <motion.div
        ref={panel.ref}
        className={faceClass}
        initial={false}
        animate={fade(face === "panel")}
        style={{ pointerEvents: face === "panel" ? "auto" : "none" }}
        inert={face !== "panel"}
      >
        <motion.div
          key={shakeKey}
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-labelledby={titleId}
          className="outline-none"
          animate={shakeKey > 0 && !reduced ? { x: [0, -6, 5, -3, 2, 0] } : { x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <FeedbackPanel
            title={title}
            titleId={titleId}
            moods={moods}
            mood={mood}
            onMoodChange={(value) => {
              setMood(value);
              setHint(false);
            }}
            message={message}
            onMessageChange={(value) => {
              setMessage(value);
              if (value.trim()) setHint(false);
            }}
            placeholder={moods.find((m) => m.value === mood)?.prompt ?? placeholder}
            maxLength={maxLength}
            sending={sending}
            error={error}
            hint={hint}
            labels={labels}
            reduced={reduced}
            textareaRef={textareaRef}
            onClose={close}
            onSend={() => void send()}
          />
        </motion.div>
      </motion.div>

      <motion.div
        ref={success.ref}
        className={faceClass}
        initial={false}
        animate={fade(face === "success")}
        style={{ pointerEvents: "none" }}
        inert={face !== "success"}
      >
        <div className="flex h-[38px] items-center gap-2 whitespace-nowrap rounded-full ps-3 pe-[18px] text-[13px] font-medium leading-[19px] text-foreground max-[480px]:h-11">
          {face === "success" ? <SuccessCheck reduced={reduced} /> : null}
          <bdi>{successLabel}</bdi>
        </div>
      </motion.div>

      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
