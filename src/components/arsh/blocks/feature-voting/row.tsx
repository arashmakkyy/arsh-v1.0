import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MessageSquare } from "lucide-react";
import { RollNumber, StatusBadge, TagMark, VotersPeek } from "./parts";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import type { FeatureRequest } from "./types";

interface RowProps {
  request: FeatureRequest;
  disabled: boolean;
  washKey: number;
  currentUser: { name: string; src?: string };
  onToggleVote: (request: FeatureRequest) => void;
  onOpenRequest?: (id: string) => void;
}

function ChevronUp() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 15C18 15 13.5809 9.00001 12 9C10.4188 8.99999 6 15 6 15" />
    </svg>
  );
}

export function RequestRow({
  request,
  disabled,
  washKey,
  currentUser,
  onToggleVote,
  onOpenRequest,
}: RowProps) {
  const [peek, setPeek] = useState(false);
  const reduced = useReducedMotion();
  const voted = !!request.voted;

  return (
    <motion.li
      layout={!reduced}
      transition={pickTransition(reduced, { duration: 0.24, ease: motionTokens.ease.standard })}
      className="relative border-t border-border-subtle"
    >
      {washKey > 0 && (
        <motion.span
          key={washKey}
          aria-hidden="true"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="pointer-events-none absolute inset-0 bg-accent-subtle"
        />
      )}
      <div className="relative flex gap-3 py-3">
        <div className="relative shrink-0">
          <AnimatePresence>
            {peek && <VotersPeek request={request} currentUser={currentUser} />}
          </AnimatePresence>
          <button
            type="button"
            disabled={disabled}
            aria-pressed={voted}
            aria-label={`${voted ? "Remove vote from" : "Vote for"} ${request.title}, ${request.votes} votes`}
            onClick={() => onToggleVote(request)}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setPeek(true);
            }}
            onPointerLeave={() => setPeek(false)}
            onFocus={() => setPeek(true)}
            onBlur={() => setPeek(false)}
            className={cn(
              "flex size-12 flex-col items-center justify-center rounded-[13px] border text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)] disabled:pointer-events-none disabled:opacity-50",
              voted
                ? "border-transparent text-white"
                : "border-border-subtle bg-surface text-foreground hover:border-[color-mix(in_oklab,var(--foreground)_18%,var(--surface))] hover:bg-[color-mix(in_oklab,var(--foreground)_4.5%,var(--surface))]",
            )}
            style={
              voted
                ? {
                    backgroundColor:
                      "light-dark(oklch(from var(--accent) calc(l - 0.06) c h), oklch(from var(--accent) calc(l + 0.02) c h))",
                  }
                : undefined
            }
          >
            <motion.span
              key={voted ? "voted" : "idle"}
              initial={reduced || !voted ? false : { y: 3 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.24, ease: motionTokens.ease.standard }}
              className="flex h-4 items-center"
            >
              <ChevronUp />
            </motion.span>
            <RollNumber value={request.votes} />
          </button>
        </div>
        <div className="min-w-0 flex-1">
          {onOpenRequest ? (
            <button
              type="button"
              onClick={() => onOpenRequest(request.id)}
              className="block max-w-full truncate text-start text-[13px] font-medium leading-5 text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]"
            >
              <bdi dir="auto">{request.title}</bdi>
            </button>
          ) : (
            <p className="truncate text-[13px] font-medium leading-5 text-foreground">
              <bdi dir="auto">{request.title}</bdi>
            </p>
          )}
          <div className="mt-1.5 flex h-[22px] items-center gap-3 text-xs leading-5 text-muted">
            {request.status && <StatusBadge status={request.status} />}
            {request.tag && (
              <span className="flex items-center gap-1.5 text-secondary @max-[360px]:hidden">
                {request.tag.mark && <TagMark mark={request.tag.mark} />}
                <bdi dir="ltr">{request.tag.label}</bdi>
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <MessageSquare size={14} strokeWidth={1.5} aria-hidden="true" />
              <span dir="ltr" className="tabular-nums">
                {request.comments}
              </span>
            </span>
          </div>
        </div>
      </div>
    </motion.li>
  );
}

export function SkeletonRow() {
  return (
    <li aria-hidden="true" className="border-t border-border-subtle">
      <div className="flex gap-3 py-3">
        <span className="size-12 shrink-0 animate-pulse rounded-[13px] bg-[color-mix(in_oklab,var(--foreground)_7%,var(--surface))]" />
        <div className="min-w-0 flex-1">
          <span className="block h-5 w-2/5 animate-pulse rounded bg-[color-mix(in_oklab,var(--foreground)_7%,var(--surface))]" />
          <span className="mt-1.5 block h-[22px] w-1/4 animate-pulse rounded-full bg-[color-mix(in_oklab,var(--foreground)_7%,var(--surface))]" />
        </div>
      </div>
    </li>
  );
}
