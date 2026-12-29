import { useCallback, useState, type MutableRefObject } from "react";
import { simulateReply } from "./simulate";
import type { ChatMessage } from "./test-view";
import type { AgentBuilderProps, AgentConfig } from "./types";

let uid = 0;
const nextId = (prefix: string) => `${prefix}-${++uid}`;

export function useTestChat(
  props: AgentBuilderProps,
  announce: (text: string) => void,
  timers: MutableRefObject<number[]>,
  controllers: MutableRefObject<Map<string, AbortController>>,
  configRef: MutableRefObject<AgentConfig>,
) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);

  const stopReply = useCallback(() => {
    controllers.current.get("send")?.abort();
    timers.current.forEach(t => window.clearTimeout(t));
    timers.current = [];
    setBusy(false);
    setMessages(prev =>
      prev.map(m => (m.role === "agent" && m.phase !== "done" ? { ...m, phase: "done" } : m)),
    );
  }, []);

  const send = useCallback(
    async (text: string) => {
      const agentId = nextId("msg");
      const started = performance.now();
      setBusy(true);
      setMessages(prev => [
        ...prev,
        { id: nextId("msg"), role: "user", text },
        { id: agentId, role: "agent", phase: "thinking", calls: [], chunks: [] },
      ]);
      const patch = (fn: (m: Extract<ChatMessage, { role: "agent" }>) => ChatMessage) =>
        setMessages(prev => prev.map(m => (m.id === agentId && m.role === "agent" ? fn(m) : m)));
      const wait = (ms: number) =>
        new Promise<void>(resolve => timers.current.push(window.setTimeout(resolve, ms)));
      const controller = new AbortController();
      controllers.current.set("send", controller);
      try {
        const replyPromise = props.onSend
          ? props.onSend(text, configRef.current, controller.signal)
          : Promise.resolve(simulateReply(text, configRef.current));
        await wait(900);
        const reply = await replyPromise;
        const calls = reply.calls ?? [];
        if (calls.length) {
          patch(m => ({ ...m, phase: "tools", calls: calls.map(c => ({ ...c, done: false })) }));
          for (let i = 0; i < calls.length; i++) {
            await wait(480);
            patch(m => ({
              ...m,
              calls: m.calls.map((c, j) => (j === i ? { ...c, done: true } : c)),
            }));
          }
        }
        const words = reply.text.split(" ");
        const chunks: string[] = [];
        for (let i = 0; i < words.length; ) {
          const size = 3 + ((i * 7) % 4);
          chunks.push(words.slice(i, i + size).join(" ") + (i + size < words.length ? " " : ""));
          i += size;
        }
        patch(m => ({ ...m, phase: "streaming" }));
        for (const chunk of chunks) {
          patch(m => ({ ...m, chunks: [...m.chunks, chunk] }));
          await wait(34);
        }
        patch(m => ({ ...m, phase: "done", elapsed: (performance.now() - started) / 1000 }));
        announce(
          props.onSend
            ? "Reply ready."
            : `Simulated reply, ${calls.length} tool calls. Nothing was sent.`,
        );
      } catch {
        patch(m => ({ ...m, phase: "done", chunks: ["Something went wrong. Try again."] }));
      } finally {
        controllers.current.delete("send");
        setBusy(false);
      }
    },
    [announce, props],
  );


  const resetChat = useCallback(() => {
    stopReply();
    setMessages([]);
  }, [stopReply]);

  return { messages, busy, send, stopReply, resetChat };
}
