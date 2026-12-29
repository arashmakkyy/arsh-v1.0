import { forwardRef, useEffect, useRef, useState } from "react";
import { ArrowUp, Square } from "lucide-react";
import { cn } from "./cn";
import type { AiAnswerLabels } from "./types";

export const Composer = forwardRef<
  HTMLTextAreaElement,
  {
    labels: AiAnswerLabels;
    empty: boolean;
    streaming: boolean;
    onAsk: (question: string) => void;
    onStop: () => void;
  }
>(function Composer({ labels, empty, streaming, onAsk, onStop }, ref) {
  const [value, setValue] = useState("");
  const innerRef = useRef<HTMLTextAreaElement | null>(null);
  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  }, [value]);
  const send = () => {
    const q = value.trim();
    if (!q || streaming) return;
    setValue("");
    onAsk(q);
  };
  return (
    <div className="shrink-0 bg-background px-4 pt-2 pb-4">
      <div className="mx-auto flex w-full max-w-[704px] items-end gap-2 rounded-[20px] border border-border bg-surface py-2 ps-4 pe-2 shadow-[var(--shadow-resting)] transition-colors focus-within:border-border-strong">
        <textarea
          ref={el => {
            innerRef.current = el;
            if (typeof ref === "function") ref(el);
            else if (ref) ref.current = el;
          }}
          value={value}
          rows={1}
          aria-label={empty ? labels.askAnything : labels.askFollowUp}
          placeholder={empty ? labels.askAnything : labels.askFollowUp}
          onChange={e => setValue(e.target.value)}
          onKeyDown={e => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          className="max-h-[132px] min-h-8 flex-1 resize-none bg-transparent py-1.5 text-[13px] leading-[19px] text-foreground outline-none placeholder:text-muted"
        />
        {streaming ? (
          <button
            type="button"
            aria-label={labels.stop}
            onClick={onStop}
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground text-background outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <Square size={13} fill="currentColor" />
          </button>
        ) : (
          <button
            type="button"
            aria-label={labels.send}
            disabled={!value.trim()}
            onClick={send}
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-full text-white outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-accent/50",
              "bg-[oklch(from_var(--accent)_max(l,min(calc(l+0.08),0.63))_c_h)]",
              !value.trim() && "opacity-55",
            )}
          >
            <ArrowUp size={16} />
          </button>
        )}
      </div>
    </div>
  );
});
