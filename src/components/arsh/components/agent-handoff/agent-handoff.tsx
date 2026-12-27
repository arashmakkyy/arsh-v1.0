"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { Composer } from "./composer";
import {
  DEFAULT_ASSISTANT,
  SIM_AGENT,
  defaultPlaceholder,
  stageAnnouncement,
} from "./defaults";
import { AgentHandoffHeader } from "./header";
import { HandoffThread } from "./handoff-thread";
import { useHandoffSimulation } from "./simulation";
import type { AgentHandoffProps, HandoffMessage, HandoffStage } from "./types";

const EMPTY_MESSAGES: HandoffMessage[] = [];
const DEFAULT_HEIGHT = 600;
const DEFAULT_PROVIDER = "intercom" as const;
const DEFAULT_TITLE = "Support chat";
const DEFAULT_ESTIMATE = "2 min";

function useAnnouncer() {
  const [message, setMessage] = useState("");
  const timer = useRef<number | null>(null);

  const announce = useCallback((next: string) => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    setMessage("");
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setMessage(next);
    }, 40);
  }, []);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  return { message, announce };
}

type HandoffViewProps = Omit<AgentHandoffProps, "stage" | "scenario"> & {
  stage: HandoffStage;
  reduced: boolean;
  simulated?: boolean;
};

function HandoffView({
  stage,
  messages = EMPTY_MESSAGES,
  agentMessages = EMPTY_MESSAGES,
  typing = null,
  summary,
  assistant,
  agent,
  provider = DEFAULT_PROVIDER,
  replyEstimate = DEFAULT_ESTIMATE,
  title = DEFAULT_TITLE,
  subtitle,
  onSend,
  onRequestHuman,
  onCancelTransfer,
  onRetry,
  placeholder,
  height = DEFAULT_HEIGHT,
  notice,
  className,
  reduced,
  simulated = false,
}: HandoffViewProps) {
  const titleId = useId();
  const rootRef = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);
  const [pinSignal, setPinSignal] = useState(0);
  const { message: announcement, announce } = useAnnouncer();
  const lastStage = useRef<HandoffStage | null>(null);
  const lastNotice = useRef<string | undefined>(undefined);

  useEffect(() => {
    const node = rootRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setPaused(!entry.isIntersecting);
      },
      { threshold: 0.05 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const stageChanged = lastStage.current !== stage;
    const noticeChanged = notice !== undefined && notice !== lastNotice.current;
    lastStage.current = stage;
    lastNotice.current = notice;
    if (noticeChanged && notice) {
      announce(notice);
    } else if (stageChanged) {
      announce(
        stageAnnouncement(stage, {
          simulated,
          agentName: agent?.name,
          replyEstimate,
        }),
      );
    }
    return () => {
      lastStage.current = null;
      lastNotice.current = undefined;
    };
  }, [stage, notice, simulated, agent?.name, replyEstimate, announce]);

  const handleSend = useCallback(
    (text: string) => {
      onSend?.(text);
      setPinSignal((value) => value + 1);
    },
    [onSend],
  );

  const resolvedHeight = typeof height === "number" ? `${height}px` : height;
  const mergedAssistant = {
    ...assistant,
    name: assistant?.name ?? DEFAULT_ASSISTANT.name,
    model: assistant?.model ?? DEFAULT_ASSISTANT.model,
  };
  const placeholderText = placeholder ?? defaultPlaceholder(stage, agent?.name);

  return (
    <section
      ref={rootRef}
      aria-labelledby={titleId}
      data-paused={paused ? "true" : "false"}
      style={{ height: resolvedHeight }}
      className={cn(
        "arsh-agent-handoff relative flex w-full max-w-[560px] min-w-0 flex-col overflow-hidden rounded-surface border border-border bg-surface font-sans text-sm leading-body tracking-body text-foreground shadow-resting [container-type:inline-size]",
        className,
      )}
    >
      <AgentHandoffHeader
        titleId={titleId}
        title={title}
        subtitle={subtitle}
        stage={stage}
        assistant={mergedAssistant}
        agent={agent}
        reduced={reduced}
      />

      <HandoffThread
        title={title}
        stage={stage}
        messages={messages}
        agentMessages={agentMessages}
        typing={typing}
        summary={summary}
        assistant={mergedAssistant}
        agent={agent}
        provider={provider}
        replyEstimate={replyEstimate}
        reduced={reduced}
        pinSignal={pinSignal}
        onRequestHuman={onRequestHuman}
        onCancelTransfer={onCancelTransfer}
        onRetry={onRetry}
      />

      {onSend ? <Composer onSend={handleSend} placeholder={placeholderText} /> : null}

      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
    </section>
  );
}

type SimulatedHandoffProps = Omit<AgentHandoffProps, "stage"> & { reduced: boolean };

function SimulatedHandoff({ reduced, scenario = "handoff", ...props }: SimulatedHandoffProps) {
  const sim = useHandoffSimulation({ scenario, reduced });
  return (
    <HandoffView
      {...props}
      stage={sim.stage}
      messages={sim.messages}
      agentMessages={sim.agentMessages}
      typing={sim.typing}
      summary={sim.summary}
      agent={SIM_AGENT}
      notice={sim.notice}
      onSend={sim.onSend}
      onRequestHuman={sim.onRequestHuman}
      onCancelTransfer={sim.onCancelTransfer}
      onRetry={sim.onRetry}
      simulated
      reduced={reduced}
    />
  );
}

export function AgentHandoff(props: AgentHandoffProps) {
  const reduced = useReducedMotion() ?? false;
  const { stage, ...rest } = props;
  if (stage === undefined) {
    return <SimulatedHandoff {...rest} reduced={reduced} />;
  }
  return <HandoffView {...rest} stage={stage} reduced={reduced} />;
}

export default AgentHandoff;
