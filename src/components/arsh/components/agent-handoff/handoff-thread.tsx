"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { animate, motion, useMotionValue } from "motion/react";
import { cn } from "./cn";
import { DEFAULT_ASSISTANT, DEFAULT_LABELS, FALLBACK_AGENT, providerName } from "./defaults";
import { HandoffCard } from "./handoff-card";
import { MessageRow } from "./message-row";
import { ClaudeMark, ProviderMark } from "./marks";
import { AgentJoinStep, ResolvedStep, ThinkingLine, TimelineNode, TypingDots } from "./timeline";
import type { HandoffAgent, HandoffAssistant, HandoffMessage, HandoffProvider, HandoffStage, HandoffSummary, HandoffTyping } from "./types";

const STICK_DISTANCE = 48;
const GRID =
  "grid grid-cols-[32px_minmax(0,1fr)] gap-x-3 [@container(max-width:400px)]:grid-cols-[28px_minmax(0,1fr)] [@container(max-width:400px)]:gap-x-2.5";

export interface HandoffThreadProps {
  title: string;
  stage: HandoffStage;
  messages: HandoffMessage[];
  agentMessages: HandoffMessage[];
  typing: HandoffTyping;
  summary?: HandoffSummary;
  assistant?: HandoffAssistant;
  agent?: HandoffAgent;
  provider: HandoffProvider;
  replyEstimate: string;
  reduced: boolean;
  pinSignal: number;
  onRequestHuman?: () => void;
  onCancelTransfer?: () => void;
  onRetry?: () => void;
}

export function HandoffThread({
  title,
  stage,
  messages,
  agentMessages,
  typing,
  summary,
  assistant,
  agent,
  provider,
  replyEstimate,
  reduced,
  pinSignal,
  onRequestHuman,
  onCancelTransfer,
  onRetry,
}: HandoffThreadProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const y = useMotionValue(0);
  const stick = useRef(true);
  const lastHeight = useRef(0);
  const reducedRef = useRef(reduced);
  useEffect(() => {
    reducedRef.current = reduced;
  }, [reduced]);

  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    const content = contentRef.current;
    if (!scroller || !content) return;
    lastHeight.current = content.offsetHeight;
    scroller.scrollTop = scroller.scrollHeight;
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      const height = content.offsetHeight;
      const delta = height - lastHeight.current;
      lastHeight.current = height;
      if (!stick.current) return;
      scroller.scrollTop = scroller.scrollHeight;
      if (delta > 0 && delta < scroller.clientHeight && !reducedRef.current) {
        y.jump(y.get() + delta);
        animate(y, 0, { type: "spring", visualDuration: 0.24, bounce: 0 });
      }
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, [y]);

  useEffect(() => {
    stick.current = true;
    const scroller = scrollRef.current;
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }, [pinSignal]);

  const handleScroll = () => {
    const scroller = scrollRef.current;
    const content = contentRef.current;
    if (!scroller || !content) return;
    const styles = window.getComputedStyle(scroller);
    const padding = parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom);
    const bottom = content.offsetHeight + padding - scroller.clientHeight;
    stick.current = bottom - scroller.scrollTop < STICK_DISTANCE;
  };

  const assistantName = assistant?.name ?? DEFAULT_ASSISTANT.name;
  const assistantModel = assistant?.model ?? DEFAULT_ASSISTANT.model;
  const joinVisible = stage === "connected" || stage === "resolved";
  const joinAgent = agent ?? FALLBACK_AGENT;
  const agentName = joinAgent.name;
  const cardStage = stage === "assistant" ? null : stage;
  const firstAgentIndex = agentMessages.findIndex((message) => message.from === "agent");
  const notes =
    joinVisible && firstAgentIndex >= 0 ? agentMessages.slice(0, firstAgentIndex) : agentMessages;
  const afterJoin =
    joinVisible && firstAgentIndex >= 0 ? agentMessages.slice(firstAgentIndex) : [];
  const lastMessage = messages[messages.length - 1];
  const quickReplyId =
    stage === "assistant" && lastMessage?.from === "assistant" && !lastMessage.streaming
      ? lastMessage.id
      : undefined;
  const assistantTyping = typing === "assistant";
  const agentTyping = typing === "agent";
  const typingLabel = DEFAULT_LABELS.typingAgent(agentName);
  const showNotes = notes.length > 0 || (!joinVisible && agentTyping);
  const showEmpty = messages.length === 0 && !assistantTyping && stage === "assistant";

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={scrollRef}
        tabIndex={0}
        role="log"
        aria-label={`${title} conversation`}
        aria-live="off"
        onScroll={handleScroll}
        className="h-full overflow-y-auto overscroll-contain px-4 py-4 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus [@container(max-width:400px)]:px-3 [@container(max-width:400px)]:py-3"
      >
        <motion.div
          ref={contentRef}
          style={{ y }}
          className="relative flex flex-col gap-4 [@container(max-width:400px)]:gap-3.5"
        >
          <div
            aria-hidden="true"
            className="arsh-handoff-timeline-line pointer-events-none absolute bottom-0 start-[15.5px] top-4 w-px [@container(max-width:400px)]:start-[13.5px] [@container(max-width:400px)]:top-3.5"
          />

          <section className={GRID}>
            <TimelineNode>{assistant?.mark ?? <ClaudeMark />}</TimelineNode>
            <div className="min-w-0">
              <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5 pb-2">
                <span className="truncate text-xs font-semibold text-foreground">
                  {assistantName}
                </span>
                <span className="truncate text-[11px] leading-none text-muted">
                  {assistantModel}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                {messages.map((message) => (
                  <MessageRow
                    key={message.id}
                    message={message}
                    assistantName={assistantName}
                    agentName={agentName}
                    reduced={reduced}
                    showRequestHuman={message.id === quickReplyId}
                    onRequestHuman={onRequestHuman}
                  />
                ))}
                {assistantTyping ? <ThinkingLine label={DEFAULT_LABELS.thinking} /> : null}
                {showEmpty ? (
                  <p className="pt-0.5 text-xs text-muted">{DEFAULT_LABELS.empty}</p>
                ) : null}
              </div>
            </div>
          </section>

          {cardStage ? (
            <>
              <section className={cn(GRID, "relative")}>
                {cardStage === "transferring" && !reduced ? (
                  <span
                    aria-hidden="true"
                    className="arsh-handoff-loop arsh-handoff-travel pointer-events-none absolute start-[13px] z-20 size-1.5 rounded-full bg-accent shadow-resting [@container(max-width:400px)]:start-[11px]"
                  />
                ) : null}
                <TimelineNode>
                  <ProviderMark provider={provider} />
                </TimelineNode>
                <div className="min-w-0">
                  <HandoffCard
                    stage={cardStage}
                    summary={summary}
                    agent={joinVisible ? joinAgent : undefined}
                    providerName={providerName(provider)}
                    replyEstimate={replyEstimate}
                    reduced={reduced}
                    onCancelTransfer={onCancelTransfer}
                    onRetry={onRetry}
                  />
                </div>
              </section>

              {showNotes ? (
                <div className={GRID}>
                  <div aria-hidden="true" />
                  <div className="flex min-w-0 flex-col gap-2">
                    {notes.map((message) => (
                      <MessageRow
                        key={message.id}
                        message={message}
                        assistantName={assistantName}
                        agentName={agentName}
                        reduced={reduced}
                      />
                    ))}
                    {!joinVisible && agentTyping ? (
                      <TypingDots label={typingLabel} agent={agent} />
                    ) : null}
                  </div>
                </div>
              ) : null}

              {joinVisible ? (
                <AgentJoinStep agent={joinAgent}>
                  {afterJoin.map((message) => (
                    <MessageRow
                      key={message.id}
                      message={message}
                      assistantName={assistantName}
                      agentName={agentName}
                      reduced={reduced}
                    />
                  ))}
                  {agentTyping ? <TypingDots label={typingLabel} agent={agent} /> : null}
                </AgentJoinStep>
              ) : null}

              {cardStage === "resolved" ? <ResolvedStep /> : null}
            </>
          ) : null}
        </motion.div>
      </div>
    </div>
  );
}
