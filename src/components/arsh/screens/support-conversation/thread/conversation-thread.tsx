"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../motion";
import { useSupportLayout } from "../layout";
import { useSupport } from "../provider";
import { findConversation, findCustomer } from "../selectors";
import type { SupportConversationRecord } from "../types";
import { cn } from "../cn";
import { EmptyState } from "./empty-state";
import { ThreadIntro } from "./thread-intro";
import { ThreadItem } from "./thread-item";
import { TypingIndicator } from "./typing-indicator";
import { supportLabels } from "../labels";

const FADE = 24;

interface ThreadPaneProps {
  conversation: SupportConversationRecord;
  fadeIn: boolean;
  scrollRef: RefObject<HTMLDivElement | null>;
  onContentChange: () => void;
}

/** Intro plus the thread list for one conversation; remounts per conversation to replay entry state. */
function ThreadPane({ conversation, fadeIn, scrollRef, onContentChange }: ThreadPaneProps) {
  const { state } = useSupport();
  const { compact, tiny } = useSupportLayout();
  const reduced = useReducedMotion();
  const seenRef = useRef<Set<string> | null>(null);
  if (seenRef.current === null) {
    seenRef.current = new Set(conversation.thread.map((item) => item.id));
  }
  const seen = seenRef.current;
  const mountedRef = useRef(false);
  const customer = findCustomer(state.customers, conversation.customerId);
  const typing = Boolean(state.typing[conversation.id]);
  const count = conversation.thread.length;

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      if (!mountedRef.current) el.scrollTop = el.scrollHeight;
      else el.scrollTo({ top: el.scrollHeight, behavior: reduced ? "auto" : "smooth" });
    }
    mountedRef.current = true;
    onContentChange();
    const frame = window.requestAnimationFrame(onContentChange);
    return () => window.cancelAnimationFrame(frame);
  }, [count, typing, reduced, scrollRef, onContentChange]);

  useEffect(() => {
    for (const item of conversation.thread) seen.add(item.id);
  }, [conversation.thread, seen]);

  const spring = pickTransition(reduced, { duration: motionTokens.duration.standard, ease: motionTokens.ease.enter }, motionTokens.reduced.instant);

  return (
    <motion.div
      initial={fadeIn && !reduced ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={spring}
      className={cn(
        "mx-auto flex w-[min(100%,848px)] flex-col px-10 pb-5 pt-7",
        compact && "px-5 pb-4 pt-5",
        tiny && "px-3.5 pb-3 pt-4",
      )}
    >
      <ThreadIntro conversation={conversation} />
      <ol aria-label={supportLabels.thread.messages} className="flex list-none flex-col p-0">
        {conversation.thread.map((item, index) => {
          const prev = index > 0 ? conversation.thread[index - 1] : undefined;
          const grouped = item.kind === "message" && prev?.kind === "message" && prev.author === item.author;
          return (
            <ThreadItem
              key={item.id}
              item={item}
              conversation={conversation}
              entering={!seen.has(item.id)}
              grouped={grouped}
            />
          );
        })}
      </ol>
      {typing ? <TypingIndicator name={customer?.name ?? conversation.customerId} src={customer?.avatarUrl} /> : null}
    </motion.div>
  );
}

/** Scrollable conversation thread with edge fades and pointer-only crossfade between conversations. */
export function ConversationThread() {
  const { state } = useSupport();
  const active = findConversation(state.conversations, state.activeId);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [fades, setFades] = useState({ top: false, bottom: false });

  const updateFades = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const top = el.scrollTop > 1;
    const bottom = el.scrollTop + el.clientHeight < el.scrollHeight - 1;
    setFades((current) => (current.top === top && current.bottom === bottom ? current : { top, bottom }));
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateFades();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(updateFades);
    observer.observe(el);
    return () => observer.disconnect();
  }, [updateFades]);

  const mask = "linear-gradient(to bottom, transparent 0, #000 var(--ft), #000 calc(100% - var(--fb)), transparent 100%)";
  const style = {
    "--ft": fades.top ? `${FADE}px` : "0px",
    "--fb": fades.bottom ? `${FADE}px` : "0px",
    maskImage: mask,
    WebkitMaskImage: mask,
  } as CSSProperties;

  return (
    <div
      ref={scrollRef}
      onScroll={updateFades}
      style={style}
      className="relative flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {active ? (
        <ThreadPane
          key={active.id}
          conversation={active}
          fadeIn={state.switchOrigin === "pointer"}
          scrollRef={scrollRef}
          onContentChange={updateFades}
        />
      ) : (
        <EmptyState />
      )}
    </div>
  );
}
