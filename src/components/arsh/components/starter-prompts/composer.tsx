"use client";

import type { FormEvent, ReactNode, RefObject } from "react";
import { ArrowUp, Check, CircleAlert, LoaderCircle, Square } from "lucide-react";
import { ACCENT_FILL, AppMark, ModelMark } from "./parts";
import { APP_NAMES, fill, type StarterPrompt, type StarterPromptsLabels } from "./types";

export type ComposerStatus = "idle" | "sending" | "done" | "error";

interface ComposerProps {
  inputId: string;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  text: string;
  placeholder: string;
  status: ComposerStatus;
  errorText: string;
  simulated: boolean;
  model: { name: string; mark?: ReactNode };
  picked: StarterPrompt | null;
  labels: StarterPromptsLabels;
  onText: (value: string) => void;
  onSubmit: (event?: FormEvent) => void;
  onStop: () => void;
}

export function Composer(props: ComposerProps) {
  const { labels, status, model, picked } = props;
  const sending = status === "sending";
  return (
    <form
      onSubmit={props.onSubmit}
      className="mt-4 rounded-[20px] border border-border bg-surface pb-2 pe-2 ps-4 pt-3.5 transition-colors focus-within:border-border-strong @max-[560px]:ps-3.5"
    >
      <label className="sr-only" htmlFor={props.inputId}>
        {fill(labels.messageLabel, { model: model.name })}
      </label>
      <textarea
        id={props.inputId}
        ref={props.textareaRef}
        value={props.text}
        rows={3}
        placeholder={props.placeholder}
        onChange={event => props.onText(event.target.value)}
        onKeyDown={event => {
          if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); props.onSubmit(); }
          if (event.key === "Escape" && sending) props.onStop();
        }}
        className="block h-[60px] w-full resize-none bg-transparent pe-2 text-[13px] leading-5 text-foreground outline-none placeholder:text-muted"
      />
      <div className="mt-2 flex h-9 items-center gap-2">
        {status === "done" ? (
          <span className="flex items-center gap-1.5 text-xs leading-4 text-secondary">
            <Check size={14} strokeWidth={1.5} className="text-success" aria-hidden="true" />
            <bdi dir="ltr">{props.simulated ? labels.sentSimulated : labels.sent}</bdi>
          </span>
        ) : status === "error" ? (
          <span className="flex min-w-0 items-center gap-1.5 text-xs leading-4 text-secondary">
            <CircleAlert size={14} strokeWidth={1.5} className="shrink-0 text-danger" aria-hidden="true" />
            <span className="truncate"><bdi dir="ltr">{props.errorText}</bdi></span>
            <button type="button" onClick={() => props.onSubmit()} className="shrink-0 cursor-pointer font-medium text-foreground underline-offset-2 hover:underline">
              {labels.retry}
            </button>
          </span>
        ) : sending ? (
          <span className="flex items-center gap-1.5 text-xs leading-4 text-secondary">
            <LoaderCircle size={14} strokeWidth={1.5} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
            <bdi dir="ltr">{fill(labels.sending, { model: model.name })}</bdi>
          </span>
        ) : (
          <>
            <span className="flex items-center gap-1.5 text-xs leading-4 text-secondary">
              {model.mark ?? <ModelMark />}
              <bdi dir="ltr">{model.name}</bdi>
            </span>
            {picked?.app ? (
              <span className="flex items-center gap-1.5 rounded-full border border-border px-2 py-1 text-xs leading-4 text-secondary">
                <AppMark app={picked.app} size={12} />
                <bdi dir="ltr">{fill(labels.usesApp, { app: APP_NAMES[picked.app] })}</bdi>
              </span>
            ) : null}
          </>
        )}
        <button
          type={sending ? "button" : "submit"}
          onClick={sending ? props.onStop : undefined}
          disabled={!sending && !props.text.trim()}
          aria-label={sending ? labels.stop : labels.send}
          className="ms-auto grid size-9 shrink-0 cursor-pointer place-items-center rounded-[13px] text-[var(--control-thumb)] transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:[outline-color:var(--focus-outline)] disabled:cursor-default disabled:opacity-[0.52]"
          style={{ backgroundColor: ACCENT_FILL }}
        >
          {sending ? (
            <Square size={13} strokeWidth={1.5} fill="currentColor" aria-hidden="true" />
          ) : (
            <ArrowUp size={16} strokeWidth={1.5} aria-hidden="true" />
          )}
        </button>
      </div>
    </form>
  );
}
