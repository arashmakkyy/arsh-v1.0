"use client";
import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { Shuffle } from "lucide-react";
import { motion } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";
import { starterPromptCategories, starterPromptSamples } from "./samples";
import { ACCENT_TEXT, SkeletonCard, StarterCard, categoryIcon } from "./parts";
import { Composer, type ComposerStatus } from "./composer";
import { DEFAULT_LABELS, fill, type StarterPrompt, type StarterPromptCategory, type StarterPromptsLabels } from "./types";

export interface StarterPromptsProps {
  greeting?: ReactNode;
  description?: ReactNode;
  prompts?: StarterPrompt[];
  categories?: StarterPromptCategory[];
  defaultCategory?: string;
  count?: number;
  loading?: boolean;
  value?: string; defaultValue?: string;
  onValueChange?: (value: string) => void;
  onSelect?: (prompt: StarterPrompt) => void;
  onSubmit?: (message: string, context: { prompt: StarterPrompt | null; signal: AbortSignal }) => Promise<void> | void;
  model?: { name: string; mark?: ReactNode };
  placeholder?: string;
  labels?: Partial<StarterPromptsLabels>;
  className?: string;
}

function sample(pool: StarterPrompt[], count: number, exclude: string[]): StarterPrompt[] {
  const fresh = pool.filter(p => !exclude.includes(p.id));
  const copy = [...(fresh.length >= count ? fresh : pool)];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j] as StarterPrompt, copy[i] as StarterPrompt];
  }
  return copy.slice(0, count);
}

export function StarterPrompts({
  greeting = "What are we working on, Maya?",
  description = "Pick a starter, or write your own below.",
  prompts = starterPromptSamples, categories = starterPromptCategories,
  defaultCategory = "all", count = 4, loading = false,
  value, defaultValue = "", onValueChange, onSelect, onSubmit,
  model = { name: "Claude Sonnet 5.5" },
  placeholder = "Ask anything, or pick a starter above",
  labels: labelOverrides, className = "",
}: StarterPromptsProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides }; const headingId = useId();
  const [category, setCategory] = useState(defaultCategory);
  const [shownIds, setShownIds] = useState<string[] | null>(null);
  const [innerValue, setInnerValue] = useState(defaultValue);
  const [picked, setPicked] = useState<StarterPrompt | null>(null);
  const [status, setStatus] = useState<ComposerStatus>("idle");
  const [errorText, setErrorText] = useState(""); const [announcement, setAnnouncement] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const text = value ?? innerValue;

  const tabs = useMemo(() => {
    const present = categories.filter(c => loading || prompts.some(p => p.category === c.id));
    return [{ id: "all", label: labels.all }, ...present];
  }, [categories, prompts, loading, labels.all]);
  const pool = useMemo(
    () => (category === "all" ? prompts : prompts.filter(p => p.category === category)),
    [prompts, category],
  );
  const shown = useMemo(() => {
    if (shownIds) {
      const pickedCards = shownIds.map(id => pool.find(p => p.id === id)).filter((p): p is StarterPrompt => Boolean(p));
      if (pickedCards.length) return pickedCards.slice(0, count);
    }
    return pool.slice(0, count);
  }, [shownIds, pool, count]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const setText = (next: string) => {
    if (value === undefined) setInnerValue(next);
    onValueChange?.(next);
  };

  const chooseCategory = (id: string) => {
    setCategory(id);
    setShownIds(null);
  };

  const shuffle = () => {
    const next = sample(pool, count, shown.map(p => p.id));
    setShownIds(next.map(p => p.id));
    setAnnouncement(fill(labels.showingNew, { count: next.length }));
  };

  const pick = (prompt: StarterPrompt) => {
    setPicked(prompt);
    setStatus("idle");
    setText(prompt.prompt);
    setAnnouncement(fill(labels.added, { title: prompt.title }));
    onSelect?.(prompt);
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    });
  };

  const stop = () => {
    abortRef.current?.abort();
    setStatus("idle");
    setAnnouncement(labels.stopped);
  };

  const submit = async (event?: FormEvent) => {
    event?.preventDefault();
    const message = text.trim();
    if (!message || status === "sending") return;
    const controller = new AbortController();
    abortRef.current = controller;
    setStatus("sending");
    setAnnouncement(fill(labels.sending, { model: model.name }) + ".");
    try {
      if (onSubmit) await onSubmit(message, { prompt: picked, signal: controller.signal });
      else await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(resolve, 1400);
        controller.signal.addEventListener("abort", () => { clearTimeout(timer); reject(new DOMException("Aborted", "AbortError")); });
      });
      if (controller.signal.aborted) return;
      setStatus("done");
      setPicked(null);
      setText("");
      setAnnouncement(onSubmit ? labels.sent : labels.sentSimulated);
    } catch (error) {
      if (controller.signal.aborted) return;
      const messageText = error instanceof Error && error.message ? error.message : labels.sendFailed;
      setErrorText(messageText);
      setStatus("error");
      setAnnouncement(messageText);
    }
  };

  const onTabKey = (event: KeyboardEvent, index: number) => {
    const rtl = typeof document !== "undefined" && document.dir === "rtl";
    let next: number | null = null;
    if (event.key === "ArrowRight") next = index + (rtl ? -1 : 1);
    if (event.key === "ArrowLeft") next = index + (rtl ? 1 : -1);
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = tabs.length - 1;
    if (next === null) return;
    event.preventDefault();
    const wrapped = (next + tabs.length) % tabs.length;
    const tab = tabs[wrapped];
    if (tab) { chooseCategory(tab.id); tabRefs.current[wrapped]?.focus(); }
  };

  const categoryOf = (prompt: StarterPrompt) => categories.find(c => c.id === prompt.category);

  return (
    <div className="@container w-full">
    <section
      aria-labelledby={headingId}
      className={`w-full rounded-[24px] border border-border bg-surface p-6 font-sans text-foreground @max-[560px]:rounded-none @max-[560px]:border-0 @max-[560px]:bg-transparent @max-[560px]:px-0 @max-[560px]:py-4 ${className}`}
    >
      <h2 id={headingId} className="text-[14px] font-medium leading-[1.1]"><bdi dir="auto">{greeting}</bdi></h2>
      {description ? <p className="mt-1.5 text-[13px] leading-5 text-secondary"><bdi dir="auto">{description}</bdi></p> : null}

      <div className="mt-3 flex items-center gap-2">
        <div role="tablist" aria-label={labels.all} className="flex min-w-0 items-center gap-0.5 overflow-x-auto rounded-[14px] border border-border bg-surface-muted p-[3px] [scrollbar-width:none]">
          {tabs.map((tab, index) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                ref={el => { tabRefs.current[index] = el; }}
                type="button"
                role="tab"
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => chooseCategory(tab.id)}
                onKeyDown={event => onTabKey(event, index)}
                className={`relative h-[30px] shrink-0 cursor-pointer rounded-[10px] px-1 text-[13px] font-medium leading-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:[outline-color:var(--focus-outline)] @min-[560px]:px-3 ${active ? "" : "text-secondary hover:text-foreground"}`}
                style={active ? { color: ACCENT_TEXT } : undefined}
              >
                {active ? (
                  <motion.span layoutId={`${headingId}-tab`} transition={motionTokens.spring.responsive} className="absolute inset-0 rounded-[10px] bg-surface shadow-resting" />
                ) : null}
                <span className="relative"><bdi dir="ltr">{tab.label}</bdi></span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={shuffle}
          disabled={loading || pool.length <= count}
          aria-label={labels.shuffle}
          className="ms-auto flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[13px] px-2 text-[13px] font-medium text-secondary transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:[outline-color:var(--focus-outline)] disabled:cursor-default disabled:opacity-50 @min-[560px]:px-3"
        >
          <Shuffle size={14} strokeWidth={1.5} aria-hidden="true" />
          <span className="hidden @min-[560px]:inline">{labels.shuffle}</span>
        </button>
      </div>

      {loading ? (
        <ul className="mt-3 grid grid-cols-1 gap-2 @min-[560px]:grid-cols-2" aria-busy="true">
          {Array.from({ length: count }, (_, i) => <SkeletonCard key={i} index={i} />)}
        </ul>
      ) : shown.length ? (
        <ul className="mt-3 grid grid-cols-1 gap-2 @min-[560px]:grid-cols-2">
          {shown.map((prompt, index) => (
            <StarterCard
              key={`${category}-${index}`}
              prompt={prompt}
              index={index}
              selected={picked?.id === prompt.id}
              categoryLabel={categoryOf(prompt)?.label ?? prompt.category}
              categoryIconNode={categoryIcon(prompt.category, categoryOf(prompt)?.icon)}
              onPick={pick}
            />
          ))}
        </ul>
      ) : (
        <div className="mt-3 grid h-[204px] place-items-center rounded-[14px] border border-dashed border-border text-center @max-[560px]:h-[320px]">
          <div>
            <p className="text-[13px] font-medium leading-5">{labels.emptyTitle}</p>
            <p className="mt-1 text-[13px] leading-5 text-secondary">{labels.emptyDescription}</p>
          </div>
        </div>
      )}

      <Composer
        inputId={`${headingId}-input`}
        textareaRef={textareaRef}
        text={text}
        placeholder={placeholder}
        status={status}
        errorText={errorText}
        simulated={!onSubmit}
        model={model}
        picked={picked}
        labels={labels}
        onText={next => { setText(next); if (status === "done" || status === "error") setStatus("idle"); }}
        onSubmit={event => void submit(event)}
        onStop={stop}
      />
      <span aria-live="polite" className="sr-only">{announcement}</span>
    </section>
    </div>
  );
}
