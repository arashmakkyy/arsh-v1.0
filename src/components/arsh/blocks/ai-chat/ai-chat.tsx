import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Activity, ArrowDown, Database, Search, Timer } from "lucide-react";
import { Composer } from "./composer";
import { ChatHeader } from "./header";
import { sampleHistory, sampleModels, sampleSuggestions } from "./sample-data";
import { Turn, type TurnSlot } from "./turn";
import { defaultLabels, type AiChatHistoryItem, type AiChatLabels, type AiChatMessage, type ChatModel, type ChatRespond, type ChatSuggestion } from "./types";
import { toSlots, useChat } from "./use-chat";

export type { AiChatHistoryItem, AiChatLabels, AiChatMessage, ChatModel, ChatRespond, ChatSource, ChatStreamEvent, ChatSuggestion, ChatTool } from "./types";

export interface AiChatProps {
  respond?: ChatRespond;
  models?: ChatModel[];
  defaultModel?: string;
  initialMessages?: AiChatMessage[];
  title?: string;
  history?: AiChatHistoryItem[];
  suggestions?: ChatSuggestion[];
  greeting?: string;
  placeholder?: string;
  autoPlay?: boolean;
  onFeedback?: (message: AiChatMessage, value: "up" | "down" | null) => void;
  onModelChange?: (model: ChatModel) => void;
  onNewChat?: () => void;
  labels?: Partial<AiChatLabels>;
  className?: string;
}

const SUGGESTION_ICONS = { database: Database, timer: Timer, activity: Activity, search: Search };
const CURRENT_ID = "current";

export function AiChat({
  respond,
  models = sampleModels,
  defaultModel,
  initialMessages,
  title,
  history,
  suggestions = sampleSuggestions,
  greeting = "What are we working on?",
  placeholder = "Ask anything",
  autoPlay,
  onFeedback,
  onModelChange,
  onNewChat,
  labels: labelOverrides,
  className = "",
}: AiChatProps) {
  const labels = useMemo(() => ({ ...defaultLabels, ...labelOverrides }), [labelOverrides]);
  const simulated = !respond;
  const [model, setModel] = useState<ChatModel>(() => models.find((m) => m.id === defaultModel) ?? models[0]!);
  const [announcement, setAnnouncement] = useState("");
  const announce = useCallback((text: string) => setAnnouncement(text), []);
  const { slots, setSlots, busy, runReply, stop, send, playScript, cancelAuto, patch } = useChat({ respond, simulated, onAnnounce: announce });

  const sampleMode = simulated && !initialMessages;
  const historyItems = useMemo<AiChatHistoryItem[]>(() => {
    const base = history ?? (sampleMode ? sampleHistory : []);
    return [{ id: CURRENT_ID, title: title ?? "Add region to orders", group: "Today", messages: [] }, ...base];
  }, [history, sampleMode, title]);
  const [activeChat, setActiveChat] = useState(CURRENT_ID);
  const [chatTitle, setChatTitle] = useState(title ?? (sampleMode ? "Add region to orders" : "New chat"));
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);
  const [showJump, setShowJump] = useState(false); const userScrolledRef = useRef(false);
  const startedRef = useRef(false);
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    if (initialMessages?.length) {
      const initial = toSlots(initialMessages);
      setSlots(initial);
      if (initialMessages[initialMessages.length - 1]!.role === "user") void runReply(initial, model);
    } else if (autoPlay ?? simulated) {
      const el = rootRef.current;
      if (!el || typeof IntersectionObserver === "undefined") { void playScript(model); return; }
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { io.disconnect(); void playScript(model); }
      }, { threshold: 0.2 });
      io.observe(el);
      return () => io.disconnect();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el && stickRef.current) el.scrollTop = el.scrollHeight;
  }, [slots]);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    stickRef.current = nearBottom;
    setShowJump(!nearBottom && userScrolledRef.current);
  };

  const handleSend = (text: string, attachments: string[]) => {
    stickRef.current = true;
    if (!slots.length) setChatTitle(text.replace(/`/g, "").slice(0, 42) || "New chat");
    send(text, attachments, model, slots);
  };

  const handleNewChat = () => {
    cancelAuto();
    stop();
    setSlots([]);
    setActiveChat(CURRENT_ID);
    setChatTitle("New chat");
    onNewChat?.();
    announce("New chat");
  };

  const handleOpenChat = (id: string) => {
    const item = historyItems.find((h) => h.id === id);
    if (!item) return;
    cancelAuto();
    stop();
    setActiveChat(id);
    setChatTitle(item.title);
    setSlots(id === CURRENT_ID && !item.messages.length ? slots : toSlots(item.messages));
    stickRef.current = true;
    announce(`Opened ${item.title}`);
  };

  const handleEdit = (slotId: string, text: string) => {
    if (!text) return;
    cancelAuto();
    const index = slots.findIndex((s) => s.id === slotId);
    const slot = slots[index]!;
    const edited: AiChatMessage = { ...slot.versions[slot.active]!, id: `${slotId}-v${slot.versions.length}`, content: text };
    const base: TurnSlot[] = [
      ...slots.slice(0, index),
      { ...slot, versions: [...slot.versions, edited], active: slot.versions.length },
    ];
    const next = slots[index + 1];
    void runReply(base, model, next?.role === "assistant" ? undefined : undefined).then(() => {
      if (next?.role === "assistant") {
        // keep later turns after the regenerated reply
        setSlots((prev) => [...prev, ...slots.slice(index + 2)]);
      }
    });
  };

  const handleRetry = (slotId: string) => {
    const index = slots.findIndex((s) => s.id === slotId);
    void runReply(slots.slice(0, index), model, slotId);
  };

  const handleFeedback = (message: AiChatMessage, value: "up" | "down" | null) => {
    const slot = slots.find((s) => s.versions.some((v) => v.id === message.id));
    if (slot) patch(slot.id, (m) => ({ ...m, feedback: value }));
    onFeedback?.(message, value);
    announce(value ? (simulated && !onFeedback ? "Feedback recorded (simulated)" : "Feedback recorded") : "Feedback cleared");
  };

  const modelFor = (slot: TurnSlot) => models.find((m) => m.id === slot.versions[slot.active]!.model) ?? model;
  const empty = slots.length === 0;

  return (
    <section
      ref={rootRef}
      aria-label={chatTitle}
      className={`@container relative flex h-[var(--chat-height,100%)] min-h-0 w-full flex-col bg-background text-foreground ${className}`}
      style={{ "--chat-column": "760px" } as CSSProperties}
    >
      <ChatHeader
        title={chatTitle}
        history={historyItems}
        activeId={activeChat}
        models={models}
        model={model}
        labels={labels}
        onOpenChat={handleOpenChat}
        onNewChat={handleNewChat}
        onModel={(m) => { setModel(m); onModelChange?.(m); announce(`${labels.model}: ${m.name}`); }}
      />
      <div ref={scrollRef} onScroll={onScroll} onWheel={() => { userScrolledRef.current = true; }} onTouchMove={() => { userScrolledRef.current = true; }} className="min-h-0 flex-1 overflow-y-auto">
        {empty ? (
          <div className="mx-auto flex h-full w-full max-w-[calc(var(--chat-column)+2rem)] flex-col items-center justify-center px-4">
            <h2 className="text-[15px] font-medium text-foreground">{greeting}</h2>
            <div className="mt-5 flex w-full max-w-[368px] flex-col gap-2">
              {suggestions.slice(0, 3).map((s) => {
                const Icon = SUGGESTION_ICONS[s.icon ?? "search"];
                return (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => handleSend(s.prompt ?? s.label, [])}
                    className="flex h-10 items-center gap-2.5 rounded-xl border border-border-subtle bg-surface px-3.5 text-start text-[13px] font-medium text-foreground outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    <Icon aria-hidden className="size-[15px] shrink-0 text-muted" />
                    <span className="truncate">{s.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mx-auto flex w-full max-w-[calc(var(--chat-column)+2rem)] flex-col gap-9 px-4 pb-10 pt-6 max-[560px]:gap-7">
            {slots.map((slot) => (
              <Turn
                key={slot.id}
                slot={slot}
                model={modelFor(slot)}
                labels={labels}
                busy={busy}
                onEdit={handleEdit}
                onRetry={handleRetry}
                onFeedback={handleFeedback}
                onVersion={(slotId, index) =>
                  setSlots((prev) => prev.map((s) => (s.id === slotId ? { ...s, active: index } : s)))
                }
                announce={announce}
              />
            ))}
          </div>
        )}
      </div>
      {showJump && !empty ? (
        <button
          type="button"
          aria-label={labels.jumpLatest}
          title={labels.jumpLatest}
          onClick={() => {
            stickRef.current = true;
            scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
            setShowJump(false);
          }}
          className="absolute bottom-24 start-1/2 flex size-9 -translate-x-1/2 items-center justify-center rounded-full border border-border-subtle bg-surface-raised text-secondary shadow-raised outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus rtl:translate-x-1/2"
        >
          <ArrowDown aria-hidden className="size-4" />
        </button>
      ) : null}
      <div className="shrink-0 px-4 pb-4 pt-1">
        <div className="mx-auto w-full max-w-[var(--chat-column)]">
          <Composer placeholder={placeholder} labels={labels} busy={busy} onSend={handleSend} onStop={stop} onType={cancelAuto} />
        </div>
      </div>
      <p aria-live="polite" className="sr-only">{announcement}</p>
    </section>
  );
}

export default AiChat;
