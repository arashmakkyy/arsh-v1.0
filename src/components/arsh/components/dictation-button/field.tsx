import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { DictationStatus, DictationTranscript } from "./types";

const LINE = 22;
const FIELD_PAD = 14; // 8 top + 6 bottom

interface FieldProps {
  value: string;
  transcript: DictationTranscript;
  status: DictationStatus;
  placeholder: string;
  ariaLabel: string;
  disabled?: boolean;
  fieldRef: React.RefObject<HTMLTextAreaElement | null>;
  onChange: (value: string) => void;
  onSendKey: () => void;
}

/**
 * The text field with a word overlay: settled words in foreground, interim
 * guesses muted, each fading in as it arrives. The textarea itself carries
 * transparent text over the overlay so caret and selection stay native.
 */
export function DictationField(props: FieldProps) {
  const { value, transcript, status, placeholder, disabled, fieldRef } = props;
  const reduced = useReducedMotion();
  const overlayRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(FIELD_PAD + LINE * 2);

  const listening = status === "listening" || status === "starting";
  const finalWords = transcript.final.split(/\s+/).filter(Boolean);
  const interimWords = transcript.interim.split(/\s+/).filter(Boolean);
  const hasTranscript = finalWords.length + interimWords.length > 0;
  const separator = value.trim() && hasTranscript ? " " : "";

  // Grows to six lines, then scrolls with the newest words in view.
  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;
    setHeight(
      Math.min(
        FIELD_PAD + LINE * 6,
        Math.max(FIELD_PAD + LINE * 2, overlay.scrollHeight),
      ),
    );
    const field = fieldRef.current;
    if (field && (status === "listening" || status === "processing")) {
      field.scrollTop = field.scrollHeight;
      overlay.scrollTop = overlay.scrollHeight;
    }
  }, [value, transcript, status, fieldRef]);

  const word = (text: string, key: string, muted: boolean) => (
    <motion.span
      key={key}
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.14 }}
      className={
        muted
          ? "text-[color-mix(in_oklab,var(--text-muted)_55%,var(--text-secondary))]"
          : undefined
      }
    >
      {text}{" "}
    </motion.span>
  );

  return (
    <div
      className="relative transition-[height] duration-200 ease-out"
      style={{ height }}
    >
      <div
        ref={overlayRef}
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden px-2 pt-2 pb-1.5 text-[13px] leading-[22px] break-words whitespace-pre-wrap text-foreground"
      >
        {value}
        {separator}
        {finalWords.map((w, i) => word(w, `f${i}-${w}`, false))}
        {interimWords.map((w, i) => word(w, `i${finalWords.length + i}-${w}`, true))}
        {!value && !hasTranscript ? (
          <span className="text-muted">{listening ? "Speak now" : placeholder}</span>
        ) : null}
      </div>
      <textarea
        ref={fieldRef}
        value={value}
        disabled={disabled}
        aria-label={props.ariaLabel}
        placeholder={placeholder}
        rows={2}
        onChange={(e) => props.onChange(e.target.value)}
        onScroll={(e) => {
          if (overlayRef.current) {
            overlayRef.current.scrollTop = e.currentTarget.scrollTop;
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !listening) {
            e.preventDefault();
            props.onSendKey();
          }
        }}
        className="absolute inset-0 resize-none overflow-y-auto bg-transparent px-2 pt-2 pb-1.5 text-[13px] leading-[22px] break-words whitespace-pre-wrap text-transparent caret-foreground outline-none placeholder:text-transparent disabled:opacity-60"
      />
    </div>
  );
}
