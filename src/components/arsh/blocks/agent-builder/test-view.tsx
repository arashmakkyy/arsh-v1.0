import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUp, FileText, RotateCcw, Square } from "lucide-react";
import { cn } from "./cn";
import { AgentOrb, ShimmerText } from "./parts";
import type { AgentBuilderLabels, AgentModel, AgentTool, TestToolCall } from "./types";

export interface ChatCall extends TestToolCall {
  done: boolean;
}

export type ChatMessage =
  | { id: string; role: "user"; text: string }
  | {
      id: string;
      role: "agent";
      phase: "thinking" | "tools" | "streaming" | "done";
      calls: ChatCall[];
      chunks: string[];
      elapsed?: number;
    };

interface TestViewProps {
  agentName: string;
  tint: number;
  model: AgentModel | undefined;
  tools: AgentTool[];
  toolCount: number;
  fileCount: number;
  labels: AgentBuilderLabels;
  messages: ChatMessage[];
  busy: boolean;
  onSend: (message: string) => void;
  onStop: () => void;
  onReset: () => void;
}

export function TestView(props: TestViewProps) {
  const { labels, messages, busy } = props;
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const submit = () => {
    const text = draft.trim();
    if (!text || busy) return;
    setDraft("");
    props.onSend(text);
  };

  return (
    <div className="flex h-full flex-col px-6 py-4 @max-[480px]:px-4">
      <div className="flex h-8 shrink-0 items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-1.5 text-xs leading-4 text-muted">
          <span className="flex shrink-0 items-center">{props.model?.mark}</span>
          <bdi dir="ltr" className="truncate">
            <span className="text-secondary">{props.model?.name}</span>
            {" · "}
            {labels.toolsCount(props.toolCount)}
            {" · "}
            {labels.filesCount(props.fileCount)}
          </bdi>
        </span>
        <button
          type="button"
          aria-label={labels.clearConversation}
          onClick={props.onReset}
          className="flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[13px] px-3 text-[13px] leading-5 font-medium text-muted outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <RotateCcw size={13} aria-hidden="true" className="-scale-x-100" />
          {labels.reset}
        </button>
      </div>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto py-4">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <p className="text-xs leading-5 font-medium text-foreground">
              {labels.tryAgent(props.agentName)}
            </p>
            <p className="mt-1 text-xs leading-4 text-muted">{labels.testNote}</p>
            <div className="mt-5 flex w-full max-w-[380px] flex-col gap-2">
              {labels.suggestions.map(suggestion => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => props.onSend(suggestion)}
                  className="min-h-[38px] cursor-pointer rounded-[14px] border border-border-subtle bg-surface px-4 py-2 text-[13px] leading-[19px] font-medium text-foreground outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {messages.map(message =>
              message.role === "user" ? (
                <div key={message.id} className="flex justify-end">
                  <p className="max-w-[85%] rounded-2xl bg-surface-muted px-3.5 py-2 text-[13px] leading-5 text-foreground">
                    <bdi dir="auto">{message.text}</bdi>
                  </p>
                </div>
              ) : (
                <AgentMessage key={message.id} message={message} {...props} />
              ),
            )}
          </div>
        )}
      </div>

      <form
        className="relative shrink-0"
        onSubmit={e => {
          e.preventDefault();
          submit();
        }}
      >
        <input
          value={draft}
          onChange={e => setDraft(e.target.value)}
          aria-label={labels.testMessage}
          placeholder={labels.messagePlaceholder(props.agentName)}
          className="h-11 w-full rounded-lg border border-border bg-background ps-4 pe-12 text-[13px] leading-5 text-foreground outline-none placeholder:text-muted focus-visible:ring-2 focus-visible:ring-accent/50"
        />
        <button
          type={busy ? "button" : "submit"}
          aria-label={busy ? labels.stopReply : labels.sendMessage}
          onClick={busy ? props.onStop : undefined}
          disabled={!busy && !draft.trim()}
          className={cn(
            "absolute end-1.5 top-1.5 flex h-8 w-8 items-center justify-center rounded-[13px] text-white outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-accent/50",
            "bg-[oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h)]",
            !busy && !draft.trim() ? "cursor-default opacity-45" : "cursor-pointer",
          )}
        >
          {busy ? (
            <Square size={12} aria-hidden="true" fill="currentColor" />
          ) : (
            <ArrowUp size={16} aria-hidden="true" />
          )}
        </button>
      </form>
    </div>
  );
}

function AgentMessage({
  message,
  agentName,
  tint,
  model,
  tools,
  labels,
}: TestViewProps & { message: Extract<ChatMessage, { role: "agent" }> }) {
  const reduced = useReducedMotion();
  return (
    <div>
      <div className="flex items-center gap-2.5">
        <AgentOrb tint={tint} size={24} />
        <span className="min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-foreground">
          {agentName}
        </span>
        <span className="shrink-0 text-xs leading-4 text-muted">
          {message.phase === "thinking" ? (
            <ShimmerText text={labels.thinking} />
          ) : message.phase === "tools" ? (
            <ShimmerText text={labels.usingTools} />
          ) : (
            <bdi dir="ltr">
              {model?.name}
              {message.elapsed != null && ` · ${message.elapsed.toFixed(1)}s`}
            </bdi>
          )}
        </span>
      </div>
      {message.calls.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5 ps-[34px]">
          {message.calls.map((call, i) => {
            const tool = tools.find(t => t.id === call.tool);
            return (
              <span
                key={`${call.tool}-${i}`}
                className="inline-flex h-[26px] items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-2.5 text-xs leading-4 text-secondary"
              >
                {call.tool === "knowledge" ? (
                  <FileText size={13} aria-hidden="true" className="text-muted" />
                ) : (
                  <span className="flex items-center [&_svg]:h-[13px] [&_svg]:w-[13px]">
                    {tool?.mark}
                  </span>
                )}
                {call.done ? (
                  <bdi dir="ltr">
                    {call.label}
                    {call.result && <span className="text-muted"> · {call.result}</span>}
                  </bdi>
                ) : (
                  <ShimmerText text={call.label} />
                )}
              </span>
            );
          })}
        </div>
      )}
      {message.chunks.length > 0 && (
        <p className="mt-2.5 ps-[34px] text-[13px] leading-5 text-foreground">
          <bdi dir="auto">
            {message.chunks.map((chunk, i) => (
              <motion.span
                key={i}
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.18 }}
              >
                {chunk}
              </motion.span>
            ))}
          </bdi>
        </p>
      )}
    </div>
  );
}
