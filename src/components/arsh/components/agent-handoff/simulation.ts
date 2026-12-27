"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SIM_SUMMARY } from "./defaults";
import {
  createSimulationEngine,
  type SimulationEngine,
} from "./simulation-engine";
import type {
  HandoffMessage,
  HandoffScenario,
  HandoffStage,
  HandoffSummary,
  HandoffTyping,
} from "./types";

export interface HandoffSimulationOptions {
  scenario: HandoffScenario;
  reduced: boolean;
}

export interface HandoffSimulation {
  stage: HandoffStage;
  messages: HandoffMessage[];
  agentMessages: HandoffMessage[];
  typing: HandoffTyping;
  summary: HandoffSummary;
  notice?: string;
  onSend: (text: string) => void;
  onRequestHuman: () => void;
  onCancelTransfer: () => void;
  onRetry: () => void;
}

export function useHandoffSimulation({
  scenario,
  reduced,
}: HandoffSimulationOptions): HandoffSimulation {
  const [stage, setStage] = useState<HandoffStage>("assistant");
  const [messages, setMessages] = useState<HandoffMessage[]>([]);
  const [agentMessages, setAgentMessages] = useState<HandoffMessage[]>([]);
  const [typing, setTyping] = useState<HandoffTyping>("assistant");
  const [notice, setNotice] = useState<string | undefined>(undefined);
  const engineRef = useRef<SimulationEngine | null>(null);

  useEffect(() => {
    const engine = createSimulationEngine(
      { scenario, reduced },
      { setStage, setMessages, setAgentMessages, setTyping, setNotice },
    );
    engineRef.current = engine;
    engine.start();
    return () => {
      engine.dispose();
      if (engineRef.current === engine) engineRef.current = null;
    };
  }, [scenario, reduced]);

  const onSend = useCallback((text: string) => engineRef.current?.send(text), []);
  const onRequestHuman = useCallback(
    () => engineRef.current?.requestHuman(),
    [],
  );
  const onCancelTransfer = useCallback(
    () => engineRef.current?.cancelTransfer(),
    [],
  );
  const onRetry = useCallback(() => engineRef.current?.retry(), []);

  return {
    stage,
    messages,
    agentMessages,
    typing,
    summary: SIM_SUMMARY,
    notice,
    onSend,
    onRequestHuman,
    onCancelTransfer,
    onRetry,
  };
}
