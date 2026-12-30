import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronUp, MessageSquare, X } from "lucide-react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import { ACCENT_BG, Face, RollNumber, StatusBadge, TeamBadge, primaryBtn } from "./parts";
import type { FeedbackRequest, FeedbackStatus } from "./types";

interface RequestRowProps {
  request: FeedbackRequest;
  statusName: string;
  expanded: boolean;
  fresh: boolean;
  onVote: (request: FeedbackRequest) => void;
  onToggle: (request: FeedbackRequest) => void;
  onComment: (request: FeedbackRequest, text: string) => void;
}

export function RequestRow({
  request,
  statusName,
  expanded,
  fresh,
  onVote,
  onToggle,
  onComment,
}: RequestRowProps) {
  const reduced = useReducedMotion();
  const [draft, setDraft] = useState("");
  const heightTransition = pickTransition(reduced, {
    duration: 0.34,
    ease: motionTokens.ease.standard,
  });

  return (
    <motion.li
      layout={reduced ? false : "position"}
      initial={fresh && !reduced ? { opacity: 0, y: -6 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={pickTransition(reduced, {
        duration: 0.36,
        ease: motionTokens.ease.standard,
      })}
      className={cn(
        "relative flex gap-4 rounded-[14px] px-3 py-4 @max-[640px]:gap-3 @max-[640px]:px-2",
        "after:absolute after:inset-x-3 after:bottom-0 after:h-px after:bg-border-subtle last:after:hidden @max-[640px]:after:inset-x-2",
        fresh && "bg-[color-mix(in_oklab,var(--accent)_7%,transparent)]",
      )}
    >
      <button
        type="button"
        onClick={() => onVote(request)}
        aria-pressed={Boolean(request.voted)}
        aria-label={`${request.voted ? "Remove vote" : "Upvote"}: ${request.title}, ${request.votes} votes`}
        className={cn(
          "flex size-12 shrink-0 flex-col items-center justify-center rounded-[13px] border text-[13px] leading-[18.2px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]",
          request.voted
            ? "border-transparent text-white"
            : "border-border-subtle bg-surface text-foreground hover:bg-surface-muted",
        )}
        style={request.voted ? { backgroundColor: ACCENT_BG } : undefined}
      >
        <motion.span
          key={String(Boolean(request.voted))}
          initial={reduced ? false : { y: request.voted ? 3 : -2 }}
          animate={{ y: 0 }}
          transition={pickTransition(reduced, {
            duration: 0.28,
            ease: motionTokens.ease.standard,
          })}
          className="inline-flex"
        >
          <ChevronUp size={16} strokeWidth={1.5} aria-hidden="true" />
        </motion.span>
        <RollNumber value={request.votes} />
      </button>
      <div className="min-w-0 flex-1">
        <h3 className="flex pe-9 text-[13px] font-normal leading-[18.85px]">
          <button
            type="button"
            onClick={() => onToggle(request)}
            aria-expanded={expanded}
            className="text-start font-[family-name:var(--font-display)] text-[13px] font-medium leading-[18.85px] tracking-[-0.39px] text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]"
          >
            <bdi dir="ltr">{request.title}</bdi>
          </button>
        </h3>
        {request.details ? (
          <p className="pt-1.5 text-[13px] leading-[18.85px] text-secondary">
            <bdi dir="ltr">{request.details}</bdi>
          </p>
        ) : null}
        <AnimatePresence initial={false}>
          {expanded ? (
            <motion.div
              key="comments"
              initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={heightTransition}
              className="overflow-hidden"
            >
              <ul className="mt-2">
                {request.comments.map((comment) => (
                  <li key={comment.id} className="flex gap-3 py-2">
                    <Face author={comment.author} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium leading-[17.4px] text-foreground">
                          <bdi dir="ltr">{comment.author.name}</bdi>
                        </span>
                        {comment.team ? <TeamBadge /> : null}
                        <span className="text-xs leading-[17.4px] text-muted">
                          <bdi dir="ltr">{comment.at}</bdi>
                        </span>
                      </div>
                      <p className="text-[13px] leading-[18.85px] text-secondary">
                        <bdi dir="ltr">{comment.text}</bdi>
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
              <form
                className="mt-4 flex h-[42px] items-center gap-2 rounded-[20px] border border-border bg-surface py-1 pe-1 ps-3 transition-colors focus-within:border-border-strong"
                onSubmit={(event) => {
                  event.preventDefault();
                  const text = draft.trim();
                  if (!text) return;
                  onComment(request, text);
                  setDraft("");
                }}
              >
                <input
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Add a comment"
                  aria-label={`Comment on ${request.title}`}
                  className="h-[30px] min-w-0 flex-1 bg-transparent text-[13px] leading-[18.85px] text-foreground outline-none placeholder:text-muted"
                />
                <button
                  type="submit"
                  disabled={draft.trim().length === 0}
                  className={primaryBtn}
                  style={{ backgroundColor: ACCENT_BG }}
                >
                  Post
                </button>
              </form>
            </motion.div>
          ) : null}
        </AnimatePresence>
        <div
          className={cn(
            "flex flex-wrap items-center gap-x-4 gap-y-2 @max-[640px]:gap-x-[6px] text-xs leading-[17.4px] text-muted",
            expanded ? "mt-4" : "mt-2",
          )}
        >
          <StatusBadge status={request.status as FeedbackStatus} name={statusName} />
          <span>
            <bdi dir="ltr">{request.category}</bdi>
          </span>
          <span className="inline-flex items-center gap-[5px]">
            <MessageSquare size={14} strokeWidth={1.5} aria-hidden="true" />
            <RollNumber value={request.comments.length} height={16.8} />
          </span>
          <span className="inline-flex items-center gap-2 text-secondary">
            <Face author={request.author} />
            <bdi dir="ltr">{request.author.name}</bdi>
            <span className="text-muted @max-[640px]:hidden">
              <bdi dir="ltr">{request.at}</bdi>
            </span>
          </span>
        </div>
      </div>
      {expanded ? (
        <button
          type="button"
          onClick={() => onToggle(request)}
          aria-label="Collapse"
          className="absolute end-2 top-3 inline-flex size-8 items-center justify-center rounded-[13px] text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]"
        >
          <X size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      ) : null}
    </motion.li>
  );
}
