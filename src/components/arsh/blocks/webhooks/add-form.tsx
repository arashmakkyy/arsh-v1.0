import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Plus } from "lucide-react";
import { motionTokens, pickTransition } from "./motion";
import { SecretReveal } from "./secret-reveal";
import type { WebhookEventOption, WebhooksLabels } from "./types";

export type ShellMode = "closed" | "form" | "reveal";

export interface NewEndpointInput {
  url: string;
  description: string;
  events: string[];
}

const inputClass =
  "h-[38px] w-full rounded-[14px] border border-border-strong bg-surface px-3 text-[13px] leading-[18.85px] text-foreground placeholder:text-muted focus:border-accent focus:outline-none";
const labelClass = "block text-[13px] leading-[18.85px] font-medium text-foreground";

export function AddShell({
  mode,
  labels,
  eventOptions,
  secret,
  onOpen,
  onClose,
  onSubmit,
  onDone,
}: {
  mode: ShellMode;
  labels: WebhooksLabels;
  eventOptions: WebhookEventOption[];
  secret: string;
  onOpen: () => void;
  onClose: () => void;
  onSubmit: (input: NewEndpointInput) => void;
  onDone: () => void;
}) {
  const reduced = useReducedMotion();
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [events, setEvents] = useState<string[]>(["order.paid"]);
  const [error, setError] = useState("");
  const urlRef = useRef<HTMLInputElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const open = mode !== "closed";

  useEffect(() => {
    if (mode === "form") urlRef.current?.focus();
  }, [mode]);

  const close = () => {
    onClose();
    toggleRef.current?.focus();
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) {
      setError("Enter the URL Halden should post events to");
      urlRef.current?.focus();
      return;
    }
    let parsed: URL | null = null;
    try {
      parsed = new URL(trimmed);
    } catch {
      parsed = null;
    }
    if (!parsed || parsed.protocol !== "https:" || !parsed.hostname.includes(".")) {
      setError("Use a public HTTPS URL, such as https://api.fernway.example/webhooks");
      urlRef.current?.focus();
      return;
    }
    if (events.length === 0) {
      setError("Choose at least one event to send");
      return;
    }
    setError("");
    onSubmit({ url: trimmed, description: description.trim(), events });
    setUrl("");
    setDescription("");
    setEvents(["order.paid"]);
  };

  const onShellKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && open) {
      e.preventDefault();
      close();
    }
  };

  const toggleEvent = (value: string) =>
    setEvents((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));

  const title =
    mode === "reveal" ? labels.endpointAdded : mode === "form" ? labels.newEndpoint : labels.addEndpoint;

  return (
    <motion.div
      layout
      transition={pickTransition(reduced, motionTokens.spring.smooth)}
      onKeyDown={onShellKeyDown}
      className={`overflow-hidden rounded-[14px] bg-[color-mix(in_oklab,var(--foreground)_5.5%,var(--surface))] ${
        open ? "col-span-full row-start-1 w-full" : "justify-self-end"
      }`}
    >
      <div className="flex h-9 items-center gap-0.5 ps-1.5 pe-3.5">
        <button
          type="button"
          ref={toggleRef}
          aria-label={labels.addEndpoint}
          aria-expanded={open}
          onClick={() => (open ? close() : onOpen())}
          className="grid h-8 w-7 shrink-0 cursor-pointer place-items-center rounded-[10px] text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <motion.span
            animate={{ rotate: open ? 45 : 0 }}
            transition={pickTransition(reduced, motionTokens.spring.snappy)}
            className="grid place-items-center"
          >
            <Plus aria-hidden="true" className="size-4" />
          </motion.span>
        </button>
        <span className="text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-foreground" role={open ? "heading" : undefined} aria-level={open ? 3 : undefined}>
          {title}
        </span>
      </div>

      <AnimatePresence initial={false}>
        {mode === "form" && (
          <motion.div
            key="form"
            initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
            className="overflow-hidden"
          >
            <form onSubmit={submit} noValidate className="grid gap-4 px-3.5 pt-1 pb-3.5">
              <div className="grid grid-cols-[1.5fr_1fr] gap-4 @max-[640px]:grid-cols-1">
                <div>
                  <label htmlFor="webhooks-url" className={labelClass}>
                    {labels.endpointUrl}
                  </label>
                  <input
                    id="webhooks-url"
                    ref={urlRef}
                    type="text"
                    inputMode="url"
                    dir="ltr"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://api.fernway.example/webhooks"
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? "webhooks-url-error" : undefined}
                    className={`${inputClass} mt-1.5 text-start ${error ? "border-danger focus:border-danger" : ""}`}
                  />
                  {error && (
                    <p id="webhooks-url-error" role="alert" className="pt-1.5 text-xs leading-[17.4px] text-danger">
                      {error}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="webhooks-description" className={labelClass}>
                    {labels.description}
                  </label>
                  <input
                    id="webhooks-description"
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Warehouse sync"
                    className={`${inputClass} mt-1.5`}
                  />
                  <p className="pt-1.5 text-xs leading-[17.4px] text-muted">{labels.optional}</p>
                </div>
              </div>

              <fieldset>
                <legend className={labelClass}>{labels.eventsToSend}</legend>
                <div className="mt-[2px] grid grid-cols-2 gap-x-4 @max-[640px]:grid-cols-1">
                  {eventOptions.map((option) => {
                    const checked = events.includes(option.value);
                    return (
                      <label key={option.value} className="flex cursor-pointer items-start">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleEvent(option.value)}
                          className="peer sr-only"
                        />
                        <span className="grid size-[38px] shrink-0 place-items-center rounded-[14px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                          <span
                            aria-hidden="true"
                            className={`grid size-[18px] place-items-center rounded-[5px] border transition-colors duration-150 ${
                              checked
                                ? "border-accent bg-accent text-accent-foreground"
                                : "border-border-strong bg-surface text-transparent"
                            }`}
                          >
                            <Check className="size-3" strokeWidth={2.5} />
                          </span>
                        </span>
                        <span className="grid gap-0.5 pt-[9.9px]">
                          <span dir="ltr" className="text-start font-mono text-xs leading-[17.4px] font-medium text-foreground">
                            {option.value}
                          </span>
                          <span className="text-xs leading-[17.4px] text-muted">{option.description}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="flex items-center gap-2">
                <p className="me-auto pe-2 text-xs leading-[17.4px] text-muted">
                  {events.length} {events.length === 1 ? "event" : "events"} selected
                </p>
                <button
                  type="button"
                  onClick={close}
                  className="h-[38px] cursor-pointer rounded-[14px] px-4 text-[13px] leading-[18.85px] font-medium text-secondary transition-colors duration-150 hover:bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {labels.cancel}
                </button>
                <button
                  type="submit"
                  className="h-[38px] cursor-pointer rounded-[14px] border border-accent bg-accent px-4 text-[13px] leading-[18.85px] font-medium text-accent-foreground transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {labels.addEndpoint}
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {mode === "reveal" && (
          <SecretReveal labels={labels} secret={secret} onDone={onDone} />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
