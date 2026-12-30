import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { findSimilarRequests, liveVoterPool, sampleRequests, sortRequests } from "./data";
import type { FeatureDraft, FeatureRequest, FeatureSort, FeatureVotingProps } from "./types";

export const DEFAULT_MESSAGE = "Each request gets one vote per person.";

export function useFeatureVoting(props: FeatureVotingProps) {
  const {
    requests: requestsProp,
    defaultSort = "top",
    onSortChange,
    onVote,
    onSubmit,
    findSimilar = findSimilarRequests,
    currentUser = { name: "Nathan Cole" },
    live,
    disabled = false,
  } = props;
  const isSample = requestsProp === undefined;
  const [requests, setRequests] = useState<FeatureRequest[]>(() =>
    (requestsProp ?? sampleRequests).map((r) => ({ ...r })),
  );
  const [sort, setSort] = useState<FeatureSort>(defaultSort);
  const [order, setOrder] = useState<string[]>(() =>
    sortRequests(requestsProp ?? sampleRequests, defaultSort),
  );
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [composerOpen, setComposerOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);
  const [wash, setWash] = useState<{ id: string; key: number }>({ id: "", key: 0 });
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const suggestRef = useRef<HTMLButtonElement>(null);
  const voteControllers = useRef(new Map<string, AbortController>());
  const requestsRef = useRef(requests);
  requestsRef.current = requests;
  const sortRef = useRef(sort);
  sortRef.current = sort;

  useEffect(() => {
    if (requestsProp === undefined) return;
    const next = requestsProp.map((r) => ({ ...r }));
    setRequests(next);
    setOrder(sortRequests(next, sortRef.current));
  }, [requestsProp]);

  const totalVotes = useMemo(() => requests.reduce((sum, r) => sum + r.votes, 0), [requests]);
  const ordered = useMemo(
    () =>
      order
        .map((id) => requests.find((r) => r.id === id))
        .filter((r): r is FeatureRequest => !!r),
    [order, requests],
  );
  const similar = useMemo(
    () => (composerOpen ? findSimilar(query, requests).slice(0, 3) : []),
    [composerOpen, findSimilar, query, requests],
  );

  const applySort = useCallback(
    (next: FeatureSort) => {
      setSort(next);
      setOrder(sortRequests(requestsRef.current, next));
      onSortChange?.(next);
    },
    [onSortChange],
  );

  const toggleVote = useCallback(
    (request: FeatureRequest) => {
      const voted = !request.voted;
      setRequests((rows) =>
        rows.map((r) =>
          r.id === request.id
            ? { ...r, voted, votes: Math.max(0, r.votes + (voted ? 1 : -1)) }
            : r,
        ),
      );
      if (voted) setWash((w) => ({ id: request.id, key: w.key + 1 }));
      voteControllers.current.get(request.id)?.abort();
      const controller = new AbortController();
      voteControllers.current.set(request.id, controller);
      const done = voted
        ? `Voted for ${request.title}.`
        : `Removed your vote from ${request.title}.`;
      if (!onVote) {
        setMessage(`${done} Simulated, nothing was sent.`);
        return;
      }
      Promise.resolve(onVote(request.id, voted, controller.signal))
        .then(() => setMessage(done))
        .catch(() => {
          if (controller.signal.aborted) return;
          setRequests((rows) =>
            rows.map((r) =>
              r.id === request.id
                ? { ...r, voted: !voted, votes: Math.max(0, r.votes + (voted ? -1 : 1)) }
                : r,
            ),
          );
          setMessage(`Could not save your vote for ${request.title}. Try again.`);
        });
    },
    [onVote],
  );

  const closeComposer = useCallback(() => {
    setComposerOpen(false);
    setQuery("");
    setPostError(null);
    suggestRef.current?.focus({ preventScroll: true });
  }, []);

  const post = useCallback(
    async (draft: FeatureDraft) => {
      setPosting(true);
      setPostError(null);
      const controller = new AbortController();
      try {
        const saved = onSubmit
          ? await onSubmit(draft, controller.signal)
          : await new Promise<undefined>((resolve) => setTimeout(resolve, 700));
        const created: FeatureRequest = saved ?? {
          id: `request-${Date.now()}`,
          title: draft.title,
          status: "review",
          votes: 1,
          comments: 0,
          createdAt: new Date().toISOString().slice(0, 10),
          trend: 1,
          voters: [{ name: currentUser.name, src: currentUser.src }],
          voted: true,
        };
        setRequests((rows) => [created, ...rows]);
        setOrder((ids) => [created.id, ...ids.filter((id) => id !== created.id)]);
        setWash((w) => ({ id: created.id, key: w.key + 1 }));
        setMessage(
          onSubmit
            ? `Posted ${created.title}.`
            : `Posted ${created.title}. Simulated, nothing was sent.`,
        );
        closeComposer();
      } catch {
        setPostError("Could not post your request. Try again.");
      } finally {
        setPosting(false);
      }
    },
    [closeComposer, currentUser.name, currentUser.src, onSubmit],
  );

  const liveEnabled = (live ?? isSample) && !reduced && !disabled;
  useEffect(() => {
    if (!liveEnabled) return;
    let timer = 0;
    let visible = true;
    const tick = () => {
      timer = window.setTimeout(
        () => {
          if (visible && !document.hidden) {
            setRequests((rows) => {
              if (rows.length === 0) return rows;
              const index = Math.floor(Math.random() * rows.length);
              const name = liveVoterPool[Math.floor(Math.random() * liveVoterPool.length)] ?? "Emma Collins";
              return rows.map((r, i) =>
                i === index
                  ? { ...r, votes: r.votes + 1, voters: [{ name }, ...(r.voters ?? [])].slice(0, 4) }
                  : r,
              );
            });
          }
          tick();
        },
        4200 + Math.random() * 2600,
      );
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
    });
    if (rootRef.current) observer.observe(rootRef.current);
    tick();
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [liveEnabled]);

  return {
    requests,
    ordered,
    totalVotes,
    similar,
    sort,
    applySort,
    toggleVote,
    message,
    composerOpen,
    setComposerOpen,
    query,
    setQuery,
    posting,
    postError,
    post,
    closeComposer,
    wash,
    reduced,
    rootRef,
    suggestRef,
  };
}
