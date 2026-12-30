import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ACCENT_BG, StatusGlyph, primaryBtn, secondaryBtn } from "./parts";
import { motionTokens, pickTransition } from "./motion";
import type { FeatureDraft, FeatureRequest } from "./types";

interface ComposerProps {
  similar: FeatureRequest[];
  query: string;
  onQueryChange: (query: string) => void;
  onVoteSimilar: (request: FeatureRequest) => void;
  onCancel: () => void;
  onPost: (draft: FeatureDraft) => Promise<void>;
  posting: boolean;
  error: string | null;
}

export function Composer({
  similar,
  query,
  onQueryChange,
  onVoteSimilar,
  onCancel,
  onPost,
  posting,
  error,
}: ComposerProps) {
  const [details, setDetails] = useState("");
  const titleRef = useRef<HTMLInputElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  const post = () => {
    if (!query.trim() || posting) return;
    void onPost({ title: query.trim(), details: details.trim() });
  };

  return (
    <form
      className="mt-4 rounded-xl border bg-surface py-3 pe-3 ps-3.5"
      style={{ borderColor: "color-mix(in oklab, var(--foreground) 24%, var(--surface))" }}
      onSubmit={(e) => {
        e.preventDefault();
        post();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          onCancel();
        }
      }}
    >
      <input
        ref={titleRef}
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Short title, like Export votes to CSV"
        aria-label="Feature title"
        aria-describedby={similar.length > 0 ? "fv-similar" : undefined}
        className="h-6 w-full bg-transparent text-[13px] font-medium leading-6 text-foreground outline-none placeholder:font-normal placeholder:text-muted"
      />
      <AnimatePresence initial={false}>
        {similar.length > 0 && (
          <motion.div
            key="similar"
            id="fv-similar"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={pickTransition(reduced, {
              duration: 0.24,
              ease: motionTokens.ease.standard,
            })}
            className="overflow-hidden"
          >
            <div className="pb-1 pt-2">
              <p className="text-xs leading-5 text-muted">
                Similar requests already exist. Vote instead?
              </p>
              <ul className="mt-1">
                {similar.map((r) => (
                  <li
                    key={r.id}
                    className="flex h-10 items-center gap-2 border-t border-border-subtle"
                  >
                    {r.status && <StatusGlyph status={r.status} />}
                    <span className="min-w-0 flex-1 truncate text-xs leading-5 text-foreground">
                      <bdi dir="auto">{r.title}</bdi>
                    </span>
                    <span dir="ltr" className="shrink-0 text-xs tabular-nums text-muted">
                      {r.votes.toLocaleString("en-US")} votes
                    </span>
                    <button
                      type="button"
                      className={secondaryBtn}
                      disabled={r.voted}
                      aria-label={`Vote for ${r.title}`}
                      onClick={() => onVoteSimilar(r)}
                    >
                      {r.voted ? "Voted" : "Vote"}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <textarea
        value={details}
        onChange={(e) => setDetails(e.target.value)}
        placeholder="What would it help your team do? (optional)"
        aria-label="Details"
        rows={2}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            post();
          }
        }}
        className="mt-1 h-10 w-full resize-none bg-transparent text-xs leading-5 text-secondary outline-none placeholder:text-muted"
      />
      {error && (
        <p role="alert" className="pb-1 text-xs leading-5 text-danger">
          {error}
        </p>
      )}
      <div className="mt-3 flex items-center gap-2">
        <span className="min-w-0 flex-1 truncate text-xs leading-5 text-muted">
          Public, with your name and vote.
        </span>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-8 shrink-0 items-center justify-center rounded-[13px] px-3 text-[13px] font-medium text-secondary transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!query.trim() || posting}
          className={primaryBtn}
          style={{ backgroundColor: ACCENT_BG }}
        >
          Post request
        </button>
      </div>
    </form>
  );
}
