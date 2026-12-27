"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { ArrowUp } from "lucide-react";
import { DEFAULT_LABELS } from "./defaults";

const MAX_HEIGHT = 120;

export interface ComposerProps {
  onSend: (text: string) => void;
  placeholder: string;
}

export function Composer({ onSend, placeholder }: ComposerProps) {
  const [value, setValue] = useState("");
  const inputId = useId();
  const hintId = useId();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const field = textareaRef.current;
    if (!field) return;
    const border = field.offsetHeight - field.clientHeight;
    field.style.height = "auto";
    field.style.height = `${Math.min(field.scrollHeight + border, MAX_HEIGHT)}px`;
  }, [value]);

  const canSend = value.trim().length > 0;

  const submit = () => {
    const text = value.trim();
    if (!text) return;
    onSend(text);
    setValue("");
    textareaRef.current?.focus();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-none items-end gap-2 border-t border-border-subtle bg-surface px-4 py-3 [@container(max-width:400px)]:px-3 [@container(max-width:400px)]:py-2.5"
    >
      <label htmlFor={inputId} className="sr-only">
        {DEFAULT_LABELS.composerLabel}
      </label>
      <textarea
        id={inputId}
        ref={textareaRef}
        rows={1}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-describedby={hintId}
        className="max-h-[120px] min-h-9 w-full min-w-0 flex-1 resize-none overflow-y-auto rounded-control border border-border bg-surface-muted/60 px-3 py-2 text-sm leading-5 tracking-body text-foreground placeholder:text-muted transition-[border-color,background-color,box-shadow] focus-visible:border-border-strong focus-visible:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus motion-reduce:transition-none"
      />
      <span id={hintId} className="sr-only">
        {DEFAULT_LABELS.composerHint}
      </span>
      <button
        type="submit"
        disabled={!canSend}
        aria-label={DEFAULT_LABELS.send}
        className="inline-grid size-9 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground transition-[background-color,transform,opacity] duration-150 hover:bg-accent-strong active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface motion-reduce:transition-none motion-reduce:active:scale-100"
      >
        <ArrowUp size={16} strokeWidth={2.2} aria-hidden="true" />
      </button>
    </form>
  );
}
