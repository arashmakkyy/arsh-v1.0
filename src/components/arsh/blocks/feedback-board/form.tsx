import { useId, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronUp } from "lucide-react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import { ACCENT_BG, RollNumber, primaryBtn } from "./parts";
import type { FeedbackDraft, FeedbackRequest } from "./types";

const STOPWORDS = new Set(["the", "for", "with", "from", "and", "new", "add"]);

export function findSimilar(title: string, requests: FeedbackRequest[]): FeedbackRequest[] {
  const words = title
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 2 && !STOPWORDS.has(word));
  if (words.length === 0) return [];
  return requests
    .map((request) => {
      const haystack = `${request.title} ${request.details}`.toLowerCase();
      const score = words.filter((word) => haystack.includes(word)).length;
      return { request, score };
    })
    .filter(({ score }) => score >= Math.min(2, words.length))
    .sort((a, b) => b.score - a.score || b.request.votes - a.request.votes)
    .slice(0, 3)
    .map(({ request }) => request);
}

interface RequestFormProps {
  requests: FeedbackRequest[];
  categories: string[];
  onPost: (draft: FeedbackDraft) => void;
  onVoteSimilar: (request: FeedbackRequest) => void;
  onClose: () => void;
}

export function RequestForm({
  requests,
  categories,
  onPost,
  onVoteSimilar,
  onClose,
}: RequestFormProps) {
  const reduced = useReducedMotion();
  const titleId = useId();
  const detailsId = useId();
  const errorId = useId();
  const titleRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [category, setCategory] = useState(categories[0] ?? "Feature");
  const [error, setError] = useState<string | null>(null);
  const similar = useMemo(() => findSimilar(title, requests), [title, requests]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (title.trim().length === 0) {
      setError("Give your request a title.");
      titleRef.current?.focus();
      return;
    }
    onPost({ title: title.trim(), details: details.trim(), category });
  };

  return (
    <motion.form
      onSubmit={submit}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
      initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
      transition={pickTransition(reduced, {
        duration: 0.34,
        ease: motionTokens.ease.standard,
      })}
      className="mt-3 overflow-hidden rounded-[20px] border border-border bg-surface"
    >
      <div className="p-4">
        <label
          htmlFor={titleId}
          className="block text-[13px] font-medium leading-[18.85px] text-foreground"
        >
          Title
        </label>
        <input
          ref={titleRef}
          id={titleId}
          value={title}
          autoFocus
          onChange={(event) => {
            setTitle(event.target.value);
            if (error) setError(null);
          }}
          placeholder="Short, specific, one idea"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="mt-1.5 h-[38px] w-full rounded-[10px] border border-border bg-surface px-3 text-[13px] leading-[18.85px] text-foreground outline-none transition-colors placeholder:text-muted focus:border-border-strong aria-[invalid=true]:border-[var(--danger)]"
        />
        {error ? (
          <p id={errorId} className="mt-1.5 text-xs leading-[17.4px] text-[var(--danger)]">
            {error}
          </p>
        ) : null}
        {similar.length > 0 ? (
          <div className="mt-3 rounded-[14px] bg-surface-muted p-3">
            <p className="text-[13px] leading-[18.85px] text-muted">Similar requests</p>
            <ul className="mt-2 space-y-2">
              {similar.map((request) => (
                <li key={request.id} className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onVoteSimilar(request)}
                    aria-pressed={Boolean(request.voted)}
                    aria-label={`${request.voted ? "Remove vote" : "Upvote"}: ${request.title}, ${request.votes} votes`}
                    className={cn(
                      "inline-flex h-8 shrink-0 items-center justify-center gap-1 rounded-[13px] border px-3 text-[13px] leading-[18.85px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]",
                      request.voted
                        ? "border-transparent text-white"
                        : "border-border-subtle bg-surface text-foreground hover:bg-surface-muted",
                    )}
                    style={request.voted ? { backgroundColor: ACCENT_BG } : undefined}
                  >
                    <ChevronUp size={14} strokeWidth={1.5} aria-hidden="true" />
                    <RollNumber value={request.votes} height={18.85} />
                  </button>
                  <span className="min-w-0 truncate text-[13px] leading-[18.85px] text-foreground">
                    <bdi dir="ltr">{request.title}</bdi>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <label
          htmlFor={detailsId}
          className="mt-3 block text-[13px] font-medium leading-[18.85px] text-foreground"
        >
          Details{" "}
          <span className="font-normal text-muted">optional</span>
        </label>
        <textarea
          id={detailsId}
          value={details}
          onChange={(event) => setDetails(event.target.value)}
          placeholder="What are you trying to do?"
          rows={3}
          className="mt-1.5 w-full resize-y rounded-[10px] border border-border bg-surface p-3 text-[13px] leading-[18.85px] text-foreground outline-none transition-colors placeholder:text-muted focus:border-border-strong"
        />
        <div className="mt-3 flex items-center justify-between gap-3 @max-[640px]:flex-col @max-[640px]:items-stretch">
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Category">
            {categories.map((option) => {
              const selected = option === category;
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setCategory(option)}
                  className={cn(
                    "inline-flex h-[30px] items-center rounded-full border px-3 text-xs font-medium leading-[17.4px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]",
                    selected
                      ? "border-transparent text-white"
                      : "border-border bg-surface text-foreground hover:bg-surface-muted",
                  )}
                  style={selected ? { backgroundColor: ACCENT_BG } : undefined}
                >
                  {option}
                </button>
              );
            })}
          </div>
          <button
            type="submit"
            className={cn(primaryBtn, "@max-[640px]:w-full")}
            style={{ backgroundColor: ACCENT_BG }}
          >
            Post request
          </button>
        </div>
      </div>
    </motion.form>
  );
}
