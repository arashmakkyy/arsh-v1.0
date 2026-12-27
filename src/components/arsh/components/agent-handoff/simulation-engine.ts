import type { Dispatch, SetStateAction } from "react";
import {
  SIM_AGENT_SCRIPT, SIM_ASSISTANT_REPLY, SIM_CANCEL_REPLY,
  SIM_CUSTOMER_ISSUE, SIM_GREETING, SIM_REQUEST_HUMAN,
} from "./defaults";
import { splitIntoChunks } from "./streamed-text";
import type { HandoffMessage, HandoffScenario, HandoffStage, HandoffTyping } from "./types";

export interface SimulationSink {
  setStage: (stage: HandoffStage) => void;
  setMessages: Dispatch<SetStateAction<HandoffMessage[]>>;
  setAgentMessages: Dispatch<SetStateAction<HandoffMessage[]>>;
  setTyping: (typing: HandoffTyping) => void;
  setNotice: (notice: string | undefined) => void;
}

export interface SimulationEngine {
  start: () => void;
  send: (text: string) => void;
  requestHuman: () => void;
  cancelTransfer: () => void;
  retry: () => void;
  dispose: () => void;
}

const STREAM_INTERVAL = 34;
const THINKING_BEAT = 420;
const REDUCED_THINKING_BEAT = 300;
const TRANSFER_BEAT = 2100;
const LOOP_PAUSE = 5200;

function clockTime(): string {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function createSimulationEngine(
  options: { scenario: HandoffScenario; reduced: boolean },
  sink: SimulationSink,
): SimulationEngine {
  const { scenario, reduced } = options;
  let stage: HandoffStage = "assistant";
  let run = 0;
  let nextId = 0;
  const timeouts = new Set<number>();
  const intervals = new Set<number>();

  function clearTimers() {
    timeouts.forEach((id) => window.clearTimeout(id));
    timeouts.clear();
    intervals.forEach((id) => window.clearInterval(id));
    intervals.clear();
  }

  function schedule(fn: () => void, ms: number, expectedRun: number) {
    const id = window.setTimeout(() => {
      timeouts.delete(id);
      if (run === expectedRun) fn();
    }, ms);
    timeouts.add(id);
  }

  function setStage(next: HandoffStage) {
    stage = next;
    sink.setStage(next);
  }

  function append(target: "messages" | "agentMessages", message: Omit<HandoffMessage, "id">) {
    nextId += 1;
    const full: HandoffMessage = { ...message, id: `${target === "messages" ? "before" : "after"}-${nextId}` };
    if (target === "messages") sink.setMessages((prev) => [...prev, full]);
    else sink.setAgentMessages((prev) => [...prev, full]);
  }

  function streamAssistant(text: string, time: string, delay: number, runId: number, onDone?: () => void) {
    schedule(() => {
      sink.setTyping("assistant");
      const chunks = splitIntoChunks(text);
      if (reduced || chunks.length <= 1) {
        schedule(() => {
          append("messages", { from: "assistant", text, time, streaming: false });
          sink.setTyping(null);
          onDone?.();
        }, REDUCED_THINKING_BEAT, runId);
        return;
      }
      schedule(() => {
        nextId += 1;
        const id = `before-${nextId}`;
        let index = 0;
        sink.setMessages((prev) => [...prev, { id, from: "assistant", text: chunks[0] ?? "", time, streaming: true }]);
        sink.setTyping(null);
        const interval = window.setInterval(() => {
          if (run !== runId) {
            window.clearInterval(interval);
            intervals.delete(interval);
            return;
          }
          index += 1;
          const next = chunks[index];
          if (next === undefined) {
            window.clearInterval(interval);
            intervals.delete(interval);
            sink.setMessages((prev) =>
              prev.map((m) => (m.id === id ? { ...m, streaming: false } : m)),
            );
            onDone?.();
            return;
          }
          sink.setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, text: m.text + next } : m)));
        }, STREAM_INTERVAL);
        intervals.add(interval);
      }, THINKING_BEAT, runId);
    }, delay, runId);
  }

  function connectAgent(runId: number) {
    setStage("connected");
    sink.setTyping("agent");
    schedule(() => {
      const first = SIM_AGENT_SCRIPT[0];
      if (first) append("agentMessages", { ...first, streaming: false });
      sink.setTyping(null);
      schedule(() => {
        const second = SIM_AGENT_SCRIPT[1];
        if (second) append("agentMessages", second);
        sink.setTyping("agent");
        schedule(() => {
          const third = SIM_AGENT_SCRIPT[2];
          if (third) append("agentMessages", third);
          sink.setTyping(null);
          schedule(() => {
            setStage("resolved");
            sink.setNotice("Simulation: conversation resolved.");
            if (!reduced) schedule(() => start(), LOOP_PAUSE, runId);
          }, 650, runId);
        }, 850, runId);
      }, 1350, runId);
    }, 850, runId);
  }

  function beginTransfer() {
    clearTimers();
    run += 1;
    const runId = run;
    sink.setTyping(null);
    sink.setNotice(undefined);
    nextId += 1;
    const request: HandoffMessage = { id: `before-${nextId}`, from: "customer", text: SIM_REQUEST_HUMAN, time: "14:04" };
    sink.setMessages((prev) => [
      ...prev.map((m) => (m.streaming ? { ...m, streaming: false } : m)),
      request,
    ]);
    setStage("transferring");
    schedule(() => {
      if (scenario === "unavailable") {
        setStage("unavailable");
        sink.setNotice("Simulation: no one available. Try again or leave a note.");
      } else {
        connectAgent(runId);
      }
    }, TRANSFER_BEAT, runId);
  }

  function start() {
    clearTimers();
    run += 1;
    const runId = run;
    nextId = 0;
    setStage("assistant");
    sink.setMessages([]);
    sink.setAgentMessages([]);
    sink.setTyping("assistant");
    sink.setNotice(undefined);
    schedule(() => {
      streamAssistant(SIM_GREETING, "14:02", 120, runId, () => {
        schedule(() => {
          append("messages", { from: "customer", text: SIM_CUSTOMER_ISSUE, time: "14:03" });
          schedule(() => {
            streamAssistant(SIM_ASSISTANT_REPLY, "14:03", 220, runId, () => {
              schedule(() => {
                if (stage === "assistant") beginTransfer();
              }, 1100, runId);
            });
          }, 380, runId);
        }, 420, runId);
      });
    }, 80, runId);
  }

  function send(text: string) {
    const value = text.trim();
    if (!value) return;
    append(stage === "assistant" ? "messages" : "agentMessages", {
      from: "customer",
      text: value,
      time: clockTime(),
    });
  }

  function requestHuman() {
    if (stage === "assistant") beginTransfer();
  }

  function cancelTransfer() {
    if (stage !== "transferring") return;
    clearTimers();
    run += 1;
    sink.setTyping(null);
    setStage("assistant");
    sink.setNotice("Simulation: transfer cancelled. You're back with the AI assistant.");
    append("messages", {
      from: "assistant",
      text: SIM_CANCEL_REPLY,
      time: "14:04",
      streaming: false,
    });
  }

  function retry() {
    if (stage !== "unavailable") return;
    clearTimers();
    run += 1;
    const runId = run;
    sink.setNotice("Simulation: trying to connect you again.");
    setStage("transferring");
    schedule(() => {
      if (scenario === "unavailable") {
        setStage("unavailable");
        sink.setNotice("Simulation: no one available. Try again or leave a note.");
      } else {
        connectAgent(runId);
      }
    }, 1900, runId);
  }

  function dispose() {
    clearTimers();
    run += 1;
  }

  return { start, send, requestHuman, cancelTransfer, retry, dispose };
}
