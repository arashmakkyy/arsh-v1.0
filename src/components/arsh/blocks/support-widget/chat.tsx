import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { SUGGESTIONS, replyTo, type SupportWidgetLabels } from "./data";
import { SecondaryButton, cn, mutedText } from "./parts";
import { motionTokens, pickTransition } from "./motion";

export interface ChatMessage {
  id: number;
  from: "ava" | "me";
  text: string;
  stamp: string;
}

function Bubble({ message }: { message: ChatMessage }) {
  const mine = message.from === "me";
  return (
    <div className={cn("flex max-w-[292px] flex-col gap-1", mine && "ms-auto items-end")}>
      <p
        className={cn(
          "rounded-[12px] px-3 py-[9px] leading-[18.85px] whitespace-pre-wrap",
          mine
            ? "rounded-ee-[4px] bg-accent text-white dark:bg-[oklch(from_var(--accent)_calc(l+0.05)_c_h)]"
            : "rounded-es-[4px] bg-surface-muted",
        )}
      >
        <bdi dir="ltr">{message.text}</bdi>
      </p>
      <span className={cn("px-1 text-xs leading-[17.4px]", mutedText)}>
        <bdi dir="ltr">{message.stamp}</bdi>
      </span>
    </div>
  );
}

export function ChatView({
  labels,
  messages,
  typing,
  usedSuggestions,
  onSuggestion,
  reduced,
}: {
  labels: SupportWidgetLabels;
  messages: ChatMessage[];
  typing: boolean;
  usedSuggestions: string[];
  onSuggestion: (text: string) => void;
  reduced: boolean | null;
}) {
  const threadRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing]);
  const remaining = SUGGESTIONS.filter((s) => !usedSuggestions.includes(s));
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={threadRef}
        role="log"
        aria-label="Messages with Ava"
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pt-4 pb-2"
      >
        <p className={cn("text-center text-xs leading-[17.4px]", mutedText)}>
          <bdi dir="ltr">{labels.today}</bdi>
        </p>
        {messages.map((m) => (
          <Bubble key={m.id} message={m} />
        ))}
        {typing ? (
          <div className="flex max-w-[292px] flex-col gap-1">
            <span className="sr-only">Ava is typing</span>
            <span
              aria-hidden="true"
              className="flex w-fit items-center gap-1 rounded-[12px] rounded-es-[4px] bg-surface-muted px-3 py-[13px]"
            >
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className={cn("block size-[6px] rounded-full bg-current", mutedText)}
                  animate={reduced ? undefined : { opacity: [0.25, 1, 0.25], y: [0, -2, 0] }}
                  transition={{
                    duration: 0.9,
                    repeat: Infinity,
                    delay: i * 0.15,
                    ease: motionTokens.ease.inOut,
                  }}
                />
              ))}
            </span>
          </div>
        ) : null}
      </div>
      {remaining.length ? (
        <div
          role="group"
          aria-label={labels.suggestedReplies}
          className="flex h-12 shrink-0 items-start justify-end gap-2 px-4 pt-1 pb-3"
        >
          {remaining.map((s) => (
            <motion.span
              key={s}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={pickTransition(reduced, motionTokens.spring.snappy)}
            >
              <SecondaryButton onClick={() => onSuggestion(s)}>{s}</SecondaryButton>
            </motion.span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

const stampTime = (offset: number) => {
  const total = 10 * 60 + 42 + offset;
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

/** Simulated conversation: typing indicator, canned replies, idle nudge. */
export function useSupportChat({
  onSend,
  isOpen,
  onUnread,
}: {
  onSend?: (message: string) => void;
  isOpen: () => boolean;
  onUnread: () => void;
}) {
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 0,
      from: "ava",
      text: "Hi Jordan, I’m Ava from Harbor support. What can I help with today?",
      stamp: `Ava · ${stampTime(0)}`,
    },
  ]);
  const clock = useRef(0);
  const nextId = useRef(1);
  const timers = useRef<number[]>([]);
  const nudged = useRef(false);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const pushAva = (text: string) => {
    clock.current += 1;
    setMessages((prev) => [
      ...prev,
      { id: nextId.current++, from: "ava", text, stamp: `Ava · ${stampTime(clock.current)}` },
    ]);
    if (!isOpen()) onUnread();
  };
  const send = (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    onSend?.(text);
    clock.current += 1;
    setMessages((prev) => [
      ...prev,
      { id: nextId.current++, from: "me", text, stamp: `Seen · ${stampTime(clock.current)}` },
    ]);
    later(() => setTyping(true), 550);
    later(() => {
      setTyping(false);
      pushAva(replyTo(text));
    }, 1900);
  };
  const nudgeIfIdle = () => {
    if (nudged.current || messages.some((m) => m.from === "me")) return;
    nudged.current = true;
    later(() => {
      if (!isOpen()) {
        pushAva(
          "No rush, Jordan. I’ll keep this conversation open, and my replies will wait for you here.",
        );
      }
    }, 2200);
  };
  return { messages, typing, send, nudgeIfIdle, later };
}
