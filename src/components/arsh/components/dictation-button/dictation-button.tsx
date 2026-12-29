import { useCallback, useRef, useState, type ReactNode } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { ArrowUp, LoaderCircle } from "lucide-react";
import { DictationPill } from "./control";
import { DictationField } from "./field";
import { ToolbarLabel, labelStateFor } from "./toolbar-label";
import { useAutoplay } from "./use-autoplay";
import { useDictation } from "./use-dictation";
import {
  ERROR_COPY,
  type DictationErrorCode,
  type DictationRecognizer,
  type DictationStatus,
  type DictationTranscript,
} from "./types";

export interface DictationButtonProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  /** Speech source. Defaults to a simulated recognizer; never touches the mic. */
  recognizer?: DictationRecognizer;
  onTranscript?: (transcript: DictationTranscript) => void;
  onCommit?: (text: string) => void;
  onSend?: (text: string) => void | Promise<void>;
  onStatusChange?: (status: DictationStatus, error?: DictationErrorCode) => void;
  /** Loop a scripted dictation until first interaction. Defaults on when simulated. */
  autoPlay?: boolean;
  maxDuration?: number;
  model?: { name: string; mark?: ReactNode } | null;
  disabled?: boolean;
  "aria-label"?: string;
  className?: string;
}

/**
 * A chat composer with voice input: the field, a model label, the dictation
 * pill and send. Words stream into the field while the person speaks,
 * interim guesses muted until they settle.
 */
export function DictationButton(props: DictationButtonProps) {
  const {
    placeholder = "Message Claude",
    recognizer,
    maxDuration,
    model = { name: "Claude Sonnet 5.5" },
    disabled,
    className,
  } = props;
  const simulated = recognizer === undefined;
  const autoPlay = props.autoPlay ?? simulated;

  const [innerValue, setInnerValue] = useState(props.defaultValue ?? "");
  const value = props.value ?? innerValue;
  const [sending, setSending] = useState(false);
  const [sentFlash, setSentFlash] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const rootRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const propsRef = useRef(props);
  propsRef.current = props;
  const valueRef = useRef(value);
  valueRef.current = value;
  const speechEndRef = useRef<(() => void) | undefined>(undefined);
  const interactedRef = useRef(false);

  const setValue = useCallback((next: string) => {
    if (propsRef.current.value === undefined) setInnerValue(next);
    propsRef.current.onValueChange?.(next);
  }, []);

  const dictation = useDictation({
    recognizer,
    maxDuration,
    onTranscript: (t) => propsRef.current.onTranscript?.(t),
    onSpeechEnd: () => speechEndRef.current?.(),
    onStatusChange: (status, code) => {
      propsRef.current.onStatusChange?.(status, code);
      if (status === "listening") {
        setAnnouncement(
          simulated
            ? "Listening. Simulated microphone, nothing is recorded."
            : "Listening.",
        );
      } else if (status === "processing") setAnnouncement("Transcribing.");
      else if (status === "denied" || status === "error") {
        setAnnouncement(ERROR_COPY[code ?? "unknown"].hint);
      }
    },
    onCancel: () => setAnnouncement("Dictation cancelled."),
    onCommit: (text) => {
      const base = valueRef.current;
      const next = base.trim() ? `${base.replace(/\s+$/, "")} ${text}` : text;
      setValue(next);
      const words = text.split(/\s+/).filter(Boolean).length;
      setAnnouncement(`Inserted ${words} ${words === 1 ? "word" : "words"}.`);
      propsRef.current.onCommit?.(text);
      if (interactedRef.current) {
        requestAnimationFrame(() => {
          const field = fieldRef.current;
          if (!field) return;
          field.focus();
          field.setSelectionRange(next.length, next.length);
        });
      }
    },
  });
  const { status, transcript, error } = dictation;
  const dictationRef = useRef(dictation);
  dictationRef.current = dictation;

  const send = useCallback(async () => {
    const text = valueRef.current.trim();
    if (!text || sending) return;
    setSending(true);
    try {
      if (propsRef.current.onSend) await propsRef.current.onSend(text);
      else await new Promise((r) => setTimeout(r, 450));
      setValue("");
      setSentFlash(true);
      setAnnouncement(
        simulated && !propsRef.current.onSend
          ? "Sent. Simulated, nothing was sent."
          : "Sent.",
      );
      setTimeout(() => setSentFlash(false), 1900);
    } finally {
      setSending(false);
    }
  }, [sending, setValue, simulated]);
  const sendRef = useRef(send);
  sendRef.current = send;

  useAutoplay(autoPlay, {
    rootRef,
    dictationRef,
    sendRef,
    speechEndRef,
    interactedRef,
  });

  const takeOver = () => {
    interactedRef.current = true;
  };
  const listening = status === "listening" || status === "starting";
  const active = listening || status === "processing";

  return (
    <div
      ref={rootRef}
      className={`@container w-full max-w-[640px] ${className ?? ""}`}
      onPointerDownCapture={takeOver}
      onKeyDownCapture={takeOver}
      onFocusCapture={takeOver}
      onKeyDown={(e) => {
        if (e.key === "Enter" && listening) {
          e.preventDefault();
          dictation.confirm();
        } else if (e.key === "Escape") {
          if (listening) dictation.cancel();
          else if (status === "denied" || status === "error") dictation.dismiss();
        }
      }}
    >
      <div
        className="rounded-[20px] border bg-surface p-2.5 transition-colors duration-300"
        style={{
          borderColor: active
            ? "color-mix(in oklab, var(--accent) 38%, var(--border))"
            : "var(--border)",
        }}
      >
        <DictationField
          value={value}
          transcript={transcript}
          status={status}
          placeholder={placeholder}
          ariaLabel={props["aria-label"] ?? "Message"}
          disabled={disabled}
          fieldRef={fieldRef}
          onChange={setValue}
          onSendKey={() => void send()}
        />
        <div className="mt-1 flex h-9 items-center gap-2 ps-2">
          <ToolbarLabel
            state={labelStateFor(status, sentFlash)}
            model={model}
            error={error}
            sentText={simulated && !props.onSend ? "Sent, simulated" : "Sent"}
          />
          <DictationPill dictation={dictation} label="Dictate" disabled={disabled} />
          <Tooltip.Provider delayDuration={400}>
            <Tooltip.Root>
              <Tooltip.Trigger asChild>
                <button
                  type="button"
                  aria-label="Send message"
                  disabled={disabled || sending || !value.trim()}
                  onClick={() => void send()}
                  className="flex size-9 flex-none cursor-pointer items-center justify-center rounded-full bg-accent text-control-thumb outline-none transition-opacity duration-200 hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-default disabled:opacity-45"
                >
                  {sending ? (
                    <LoaderCircle size={18} aria-hidden="true" className="animate-spin" />
                  ) : (
                    <ArrowUp size={18} aria-hidden="true" />
                  )}
                </button>
              </Tooltip.Trigger>
              <Tooltip.Portal>
                <Tooltip.Content
                  side="top"
                  sideOffset={6}
                  className="z-50 rounded-lg bg-foreground px-2 py-1 text-xs font-medium text-background shadow-floating"
                >
                  Send
                </Tooltip.Content>
              </Tooltip.Portal>
            </Tooltip.Root>
          </Tooltip.Provider>
        </div>
      </div>
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
