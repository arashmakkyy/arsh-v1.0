import { useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";
import { cn } from "./cn";
import { sampleRequests } from "./data";
import { RequestForm } from "./form";
import { motionTokens, pickTransition } from "./motion";
import { ACCENT_BG, STATUS_META, primaryBtn } from "./parts";
import { Toolbar, type Filter, type Sort } from "./toolbar";
import { RequestRow } from "./row";
import type {
  FeedbackBoardProps,
  FeedbackDraft,
  FeedbackRequest,
  FeedbackStatus,
} from "./types";

const DEFAULT_STATUSES: { id: FeedbackStatus; name: string }[] = [
  { id: "review", name: "Under review" },
  { id: "planned", name: "Planned" },
  { id: "progress", name: "In progress" },
  { id: "done", name: "Complete" },
];

function sortedIds(requests: FeedbackRequest[], sort: Sort): string[] {
  return [...requests]
    .sort((a, b) => (sort === "top" ? b.votes - a.votes : b.created - a.created))
    .map((request) => request.id);
}

export function FeedbackBoard({
  requests: controlled,
  defaultRequests,
  onRequestsChange,
  onVote,
  onSubmit,
  onComment,
  statuses = DEFAULT_STATUSES,
  categories = ["Feature", "Integration", "Improvement"],
  currentUser = { name: "You" },
  defaultSort = "top",
  title = "Feedback",
  className,
}: FeedbackBoardProps) {
  const reduced = useReducedMotion();
  const [internal, setInternal] = useState<FeedbackRequest[]>(
    () => defaultRequests ?? sampleRequests,
  );
  const requests = controlled ?? internal;
  const [sort, setSort] = useState<Sort>(defaultSort);
  const [filter, setFilter] = useState<Filter>("all");
  const [order, setOrder] = useState<string[]>(() =>
    sortedIds(defaultRequests ?? sampleRequests, defaultSort),
  );
  const [formOpen, setFormOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [freshId, setFreshId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const sequence = useRef(0);

  const commit = (next: FeedbackRequest[]) => {
    if (!controlled) setInternal(next);
    onRequestsChange?.(next);
  };

  const counts = useMemo(() => {
    const map = new Map<Filter, number>([["all", requests.length]]);
    for (const status of statuses) {
      map.set(status.id, requests.filter((r) => r.status === status.id).length);
    }
    return map;
  }, [requests, statuses]);

  const visible = useMemo(() => {
    const byId = new Map(requests.map((request) => [request.id, request]));
    const ordered = order
      .map((id) => byId.get(id))
      .filter((request): request is FeedbackRequest => Boolean(request));
    const rest = requests.filter((request) => !order.includes(request.id));
    return [...ordered, ...rest].filter(
      (request) => filter === "all" || request.status === filter,
    );
  }, [requests, order, filter]);

  const changeSort = (next: Sort) => {
    setSort(next);
    setOrder(sortedIds(requests, next));
  };

  const toggleVote = (target: FeedbackRequest) => {
    const voted = !target.voted;
    commit(
      requests.map((request) =>
        request.id === target.id
          ? { ...request, voted, votes: request.votes + (voted ? 1 : -1) }
          : request,
      ),
    );
    onVote?.(target.id, voted);
    setAnnouncement(
      voted ? `Voted for ${target.title}` : `Removed your vote for ${target.title}`,
    );
  };

  const postRequest = (draft: FeedbackDraft) => {
    sequence.current += 1;
    const created = Math.max(0, ...requests.map((request) => request.created)) + 1;
    const request: FeedbackRequest = {
      id: `request-${Date.now()}-${sequence.current}`,
      title: draft.title,
      details: draft.details,
      category: draft.category,
      status: "review",
      votes: 1,
      voted: true,
      author: currentUser,
      at: "Just now",
      created,
      comments: [],
    };
    commit([request, ...requests]);
    setOrder((prev) => [request.id, ...prev.filter((id) => id !== request.id)]);
    setFilter("all");
    setFormOpen(false);
    setFreshId(request.id);
    onSubmit?.(draft);
    setAnnouncement(`Posted ${draft.title}`);
    window.setTimeout(() => setFreshId(null), 2400);
  };

  const postComment = (target: FeedbackRequest, text: string) => {
    sequence.current += 1;
    commit(
      requests.map((request) =>
        request.id === target.id
          ? {
              ...request,
              comments: [
                ...request.comments,
                {
                  id: `comment-${Date.now()}-${sequence.current}`,
                  author: currentUser,
                  text,
                  at: "Just now",
                },
              ],
            }
          : request,
      ),
    );
    onComment?.(target.id, text);
    setAnnouncement(`Comment posted on ${target.title}`);
  };

  return (
    <section
      className={cn(
        "@container relative flex h-full w-full min-w-0 flex-col bg-surface text-[13px] leading-[18.85px] text-foreground",
        className,
      )}
    >
      <div className="h-[min(660px,100%)] min-h-0 shrink-0 overflow-y-auto">
        <header className="sticky top-0 z-10 bg-[color-mix(in_oklab,var(--surface)_92%,transparent)] backdrop-blur-md">
          <div className="px-[max(16px,calc((100%-772px)/2))] pb-3 pt-5 @max-[640px]:pt-[18px]">
            <div className="flex h-8 items-center justify-between gap-3">
              <h2 className="text-[20px] font-medium leading-[22px] tracking-[-0.6px]">
                <bdi dir="ltr">{title}</bdi>
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen((open) => !open)}
                aria-expanded={formOpen}
                aria-label={formOpen ? "Cancel" : "New request"}
                className={cn(primaryBtn, "min-w-[132px]")}
                style={{ backgroundColor: ACCENT_BG }}
              >
                <motion.span
                  animate={{ rotate: formOpen ? 45 : 0 }}
                  transition={pickTransition(reduced, {
                    duration: 0.24,
                    ease: motionTokens.ease.standard,
                  })}
                  className="inline-flex"
                >
                  <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
                </motion.span>
                {formOpen ? "Cancel" : "New request"}
              </button>
            </div>
            <AnimatePresence initial={false}>
              {formOpen ? (
                <RequestForm
                  key="form"
                  requests={requests}
                  categories={categories}
                  onPost={postRequest}
                  onVoteSimilar={toggleVote}
                  onClose={() => setFormOpen(false)}
                />
              ) : null}
            </AnimatePresence>
            <Toolbar
              statuses={statuses}
              counts={counts}
              filter={filter}
              sort={sort}
              onFilter={setFilter}
              onSort={changeSort}
            />
          </div>
        </header>
        <LayoutGroup>
          <ul className="mx-auto w-full max-w-[820px] px-5 pb-6 pt-2 @max-[640px]:px-3 @max-[640px]:pb-5 @max-[640px]:pt-1">
            {visible.map((request) => (
              <RequestRow
                key={request.id}
                request={request}
                statusName={
                  statuses.find((status) => status.id === request.status)?.name ??
                  STATUS_META[request.status].name
                }
                expanded={expandedId === request.id}
                fresh={freshId === request.id}
                onVote={toggleVote}
                onToggle={(target) =>
                  setExpandedId((prev) => (prev === target.id ? null : target.id))
                }
                onComment={postComment}
              />
            ))}
            {visible.length === 0 ? (
              <li className="px-3 py-10 text-center text-[13px] leading-[18.85px] text-muted">
                No requests with this status yet.
              </li>
            ) : null}
          </ul>
        </LayoutGroup>
      </div>
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </section>
  );
}
