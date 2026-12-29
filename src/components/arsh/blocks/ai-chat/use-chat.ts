import { useCallback, useEffect, useRef, useState } from "react";
import { scriptedTurns, simulatedRespond } from "./sample-data";
import type { TurnSlot } from "./turn";
import type { AiChatMessage, ChatModel, ChatRespond } from "./types";

let seq = 0;
const uid = () => `m${++seq}-${Date.now().toString(36)}`;

export function toSlots(messages: AiChatMessage[]): TurnSlot[] {
  return messages.map((m) => ({ id: m.id, role: m.role, versions: [m], active: 0 }));
}

export function visibleMessages(slots: TurnSlot[]): AiChatMessage[] {
  return slots.map((s) => s.versions[s.active]!);
}

export function useChat({
  respond,
  simulated,
  onAnnounce,
}: {
  respond?: ChatRespond;
  simulated: boolean;
  onAnnounce: (text: string) => void;
}) {
  const [slots, setSlots] = useState<TurnSlot[]>([]);
  const [busy, setBusy] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const autoRef = useRef(false);

  const patch = useCallback((slotId: string, fn: (m: AiChatMessage) => AiChatMessage) => {
    setSlots((prev) =>
      prev.map((s) =>
        s.id === slotId
          ? { ...s, versions: s.versions.map((v, i) => (i === s.active ? fn(v) : v)) }
          : s,
      ),
    );
  }, []);

  const runReply = useCallback(
    async (base: TurnSlot[], model: ChatModel, replaceSlotId?: string) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const replyId = uid();
      const fresh: AiChatMessage = { id: replyId, role: "assistant", content: "", model: model.id, status: "thinking" };
      let working: TurnSlot[];
      if (replaceSlotId) {
        working = base.map((s) =>
          s.id === replaceSlotId ? { ...s, versions: [...s.versions, fresh], active: s.versions.length } : s,
        );
      } else {
        working = [...base, { id: replyId, role: "assistant" as const, versions: [fresh], active: 0 }];
      }
      const slotId = replaceSlotId ?? replyId;
      setSlots(working);
      setBusy(true);
      onAnnounce(simulated ? "Reply started (simulated)" : "Reply started");

      let buffered = "";
      let revealed = 0;
      let streamDone = false;
      const reveal = setInterval(() => {
        if (revealed >= buffered.length) return;
        const rest = buffered.slice(revealed);
        const words = rest.match(/^\S+\s+\S+\s+\S+\s+/)?.[0] ?? rest;
        revealed += words.length;
        const slice = buffered.slice(0, revealed);
        patch(slotId, (m) => ({ ...m, content: slice, status: streamDone && revealed >= buffered.length ? m.status : "streaming" }));
      }, 34);

      try {
        const source = respond ?? simulatedRespond;
        for await (const event of source(visibleMessages(base), { signal: controller.signal, model })) {
          if (controller.signal.aborted) break;
          if (event.type === "reasoning") patch(slotId, (m) => ({ ...m, reasoning: (m.reasoning ?? "") + event.delta }));
          else if (event.type === "reasoning-end") patch(slotId, (m) => ({ ...m, thoughtFor: event.seconds ?? m.thoughtFor ?? 1 }));
          else if (event.type === "tool")
            patch(slotId, (m) => {
              const tools = [...(m.tools ?? [])];
              const i = tools.findIndex((t) => t.id === event.tool.id);
              if (i >= 0) tools[i] = event.tool; else tools.push(event.tool);
              return { ...m, tools };
            });
          else if (event.type === "sources") patch(slotId, (m) => ({ ...m, sources: event.sources }));
          else if (event.type === "text") buffered += event.delta;
          else if (event.type === "error") throw new Error(event.message);
        }
        streamDone = true;
        // let the reveal clock finish pacing the buffered text
        while (revealed < buffered.length && !controller.signal.aborted) {
          await new Promise((r) => setTimeout(r, 40));
        }
        clearInterval(reveal);
        if (controller.signal.aborted) {
          patch(slotId, (m) => ({ ...m, content: buffered.slice(0, Math.max(revealed, m.content.length)), status: "stopped" }));
          onAnnounce(simulated ? "Reply stopped (simulated)" : "Reply stopped");
        } else {
          patch(slotId, (m) => ({ ...m, content: buffered, status: "done" }));
          onAnnounce(simulated ? "Reply finished (simulated)" : "Reply finished");
        }
      } catch (err) {
        clearInterval(reveal);
        if (controller.signal.aborted || (err instanceof DOMException && err.name === "AbortError")) {
          patch(slotId, (m) => ({ ...m, status: "stopped" }));
          onAnnounce(simulated ? "Reply stopped (simulated)" : "Reply stopped");
        } else {
          patch(slotId, (m) => ({ ...m, status: "error", error: err instanceof Error ? err.message : "Something went wrong" }));
          onAnnounce("Reply failed");
        }
      } finally {
        setBusy(false);
      }
    },
    [respond, simulated, patch, onAnnounce],
  );

  const stop = useCallback(() => abortRef.current?.abort(), []);
  const cancelAuto = useCallback(() => { autoRef.current = true; }, []);

  const send = useCallback(
    (text: string, attachments: string[], model: ChatModel, current: TurnSlot[]) => {
      autoRef.current = true;
      const user: AiChatMessage = { id: uid(), role: "user", content: text, attachments };
      const base = [...current, { id: user.id, role: "user" as const, versions: [user], active: 0 }];
      void runReply(base, model);
      return base;
    },
    [runReply],
  );

  const playScript = useCallback(
    async (model: ChatModel) => {
      let current: TurnSlot[] = [];
      for (const turn of scriptedTurns) {
        if (autoRef.current) return;
        const user: AiChatMessage = { id: uid(), role: "user", content: turn.user };
        current = [...current, { id: user.id, role: "user" as const, versions: [user], active: 0 }];
        setSlots(current);
        await runReply(current, model);
        current = await new Promise<TurnSlot[]>((resolve) =>
          setSlots((prev) => { resolve(prev); return prev; }),
        );
        if (autoRef.current) return;
        await new Promise((r) => setTimeout(r, 900));
      }
    },
    [runReply],
  );

  useEffect(() => () => abortRef.current?.abort(), []);

  return { slots, setSlots, busy, runReply, stop, send, playScript, cancelAuto, patch };
}
