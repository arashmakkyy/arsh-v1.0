"use client";

import { memo } from "react";
import { Headset } from "lucide-react";
import { cn } from "./cn";
import { DEFAULT_LABELS } from "./defaults";
import { StreamedText } from "./streamed-text";
import type { HandoffMessage } from "./types";

export interface MessageRowProps {
  message: HandoffMessage;
  assistantName: string;
  agentName: string;
  reduced: boolean;
  showRequestHuman?: boolean;
  onRequestHuman?: () => void;
}

export const MessageRow = memo(function MessageRow({
  message,
  assistantName,
  agentName,
  reduced,
  showRequestHuman = false,
  onRequestHuman,
}: MessageRowProps) {
  const mine = message.from === "customer";
  const sender =
    message.from === "assistant" ? assistantName : message.from === "agent" ? agentName : "You";
  const showQuickReply =
    message.from === "assistant" &&
    showRequestHuman &&
    !message.streaming &&
    Boolean(onRequestHuman);

  return (
    <div className={cn("flex min-w-0", mine ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "flex min-w-0 max-w-[82%] flex-col [@container(max-width:400px)]:max-w-[88%]",
          mine ? "items-end" : "items-start",
        )}
      >
        <div
          className={cn(
            "max-w-full px-3.5 py-2.5 text-sm leading-[1.48] tracking-body",
            mine
              ? "rounded-[18px] rounded-ee-md bg-accent text-accent-foreground shadow-resting"
              : "rounded-[18px] rounded-es-md border border-border-subtle bg-surface-muted text-foreground",
          )}
        >
          <span className="sr-only">{sender}: </span>
          <StreamedText
            text={message.text}
            streaming={message.streaming}
            reduced={reduced}
          />
        </div>

        {message.time ? (
          <span className="mt-1 text-[11px] leading-none tabular-nums text-muted">
            {message.time}
          </span>
        ) : null}

        {showQuickReply && onRequestHuman ? (
          <button
            type="button"
            onClick={onRequestHuman}
            className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-pill border border-border bg-surface px-3 text-xs font-medium text-foreground shadow-resting transition-[background-color,border-color,transform] duration-150 hover:border-border-strong hover:bg-surface-muted active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <Headset
              size={13}
              strokeWidth={2}
              aria-hidden="true"
              className="text-accent"
            />
            <span>{DEFAULT_LABELS.requestHuman}</span>
          </button>
        ) : null}
      </div>
    </div>
  );
});
