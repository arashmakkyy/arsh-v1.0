import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { BusyState } from "./focus-card";
import { DEFAULT_LABELS } from "./labels";
import { sampleRequests, sampleResolved, sampleRules } from "./sample-data";
import type {
  AgentApprovalsProps,
  ApprovalDecision,
  ApprovalOutcome,
  ApprovalRequest,
  ApprovalRule,
  ResolvedEntry,
} from "./types";

function useNow() {
  return useSyncExternalStore(
    (onChange) => {
      const id = setInterval(onChange, 15_000);
      return () => clearInterval(id);
    },
    () => Math.floor(Date.now() / 15_000) * 15_000,
    () => 0,
  );
}

export function useApprovals(props: AgentApprovalsProps) {
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...props.labels }), [props.labels]);
  const reviewer = props.reviewer ?? "Emma Collins";
  const workspace = props.workspace ?? "Northwind";
  const simulated = !props.onDecision;
  const reduce = useReducedMotion();
  const now = useNow();

  const [queue, setQueue] = useState<ApprovalRequest[]>(() => props.requests ?? sampleRequests());
  const [rules, setRules] = useState<ApprovalRule[]>(() => props.rules ?? sampleRules());
  const [log, setLog] = useState<ResolvedEntry[]>(() => props.resolved ?? sampleResolved());
  const [focusId, setFocusId] = useState<string | null>(() => queue[0]?.id ?? null);
  const [edits, setEdits] = useState<Record<string, Record<string, string>>>({});
  const [busy, setBusy] = useState<BusyState>(null);
  const [covered, setCovered] = useState<Set<string>>(new Set());
  const [resolvedOpen, setResolvedOpen] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [chip, setChip] = useState<{ x: number; y: number; dx: number; dy: number } | null>(null);
  const [wash, setWash] = useState(false);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const rootRef = useRef<HTMLElement | null>(null);
  const regionRef = useRef<HTMLDivElement | null>(null);
  const rulesTriggerRef = useRef<HTMLButtonElement | null>(null);
  const stateRef = useRef({ queue, focusId, busy, edits });
  stateRef.current = { queue, focusId, busy, edits };
  const seenIds = useRef(new Set(queue.map((r) => r.id)));

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, reduce ? Math.min(ms, 60) : ms));
  }, [reduce]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Requests added to a later prop array join the end of the queue.
  useEffect(() => {
    if (!props.requests) return;
    const fresh = props.requests.filter((r) => !seenIds.current.has(r.id));
    if (fresh.length) {
      fresh.forEach((r) => seenIds.current.add(r.id));
      setQueue((q) => [...q, ...fresh]);
    }
  }, [props.requests]);

  const focused = queue.find((r) => r.id === focusId) ?? queue[0] ?? null;
  const queued = queue.filter((r) => r.id !== focused?.id);

  const finishRemoval = useCallback(
    (request: ApprovalRequest, outcome: ApprovalOutcome, edited: boolean, decidedBy: string) => {
      setQueue((q) => q.filter((r) => r.id !== request.id));
      setLog((l) => [
        {
          id: `res-${request.id}-${Date.now()}`,
          agentName: request.agent.name,
          tool: request.tool,
          summary: request.summary,
          outcome,
          edited,
          decidedBy,
          decidedAt: new Date().toISOString(),
        },
        ...l,
      ]);
      setBusy(null);
      setFocusId((current) => {
        if (current !== request.id) return current;
        const rest = stateRef.current.queue.filter((r) => r.id !== request.id);
        return rest[0]?.id ?? null;
      });
      regionRef.current?.focus({ preventScroll: true });
    },
    [],
  );

  const deliver = useCallback(
    (request: ApprovalRequest, outcome: ApprovalOutcome, ruleId?: string) => {
      const values = Object.fromEntries(
        request.args.map((a) => [a.key, stateRef.current.edits[request.id]?.[a.key] ?? a.value]),
      );
      const edited = request.args.some((a) => values[a.key] !== a.value);
      const decision: ApprovalDecision = {
        requestId: request.id,
        outcome,
        args: values,
        edited,
        ruleId,
        decidedBy: reviewer,
        decidedAt: new Date().toISOString(),
      };
      setBusy({ stage: "sending", outcome });
      const settle = () => {
        setBusy({ stage: "done", outcome });
        later(() => finishRemoval(request, outcome, edited, reviewer), 650);
      };
      const fail = (error: unknown) =>
        setBusy({
          stage: "error",
          outcome,
          message: error instanceof Error ? error.message : "The agent did not get your decision. Nothing ran.",
        });
      if (props.onDecision) {
        try {
          const result = props.onDecision(decision);
          if (result instanceof Promise) result.then(settle, fail);
          else settle();
        } catch (error) {
          fail(error);
        }
      } else {
        later(settle, 900);
      }
      const verb = outcome === "denied" ? labels.denied : labels.approved;
      setAnnounce(
        `${verb}: ${request.agent.name}, ${request.summary}.${simulated ? ` ${labels.simulated}.` : ""}`,
      );
    },
    [finishRemoval, labels, later, props, reviewer, simulated],
  );

  const decide = useCallback(
    (outcome: "approved" | "denied") => {
      const { queue: q, focusId: f, busy: b } = stateRef.current;
      const request = q.find((r) => r.id === f) ?? q[0];
      if (!request || (b && b.stage !== "error")) return;
      deliver(request, outcome);
    },
    [deliver],
  );

  const always = useCallback(
    (scope: "agent" | "workspace") => {
      const request = focused;
      if (!request || busy) return;
      const rule: ApprovalRule = {
        id: `rule-${request.tool.id}-${Date.now()}`,
        tool: request.tool,
        scope,
        agent: scope === "agent" ? { id: request.agent.id, name: request.agent.name } : undefined,
        createdBy: reviewer,
        createdAt: new Date().toISOString(),
      };
      const coveredNow = queue.filter(
        (r) =>
          r.id !== request.id &&
          r.tool.id === rule.tool.id &&
          (scope === "workspace" || r.agent.id === request.agent.id),
      );
      // Chip flight from the Always allow trigger up into the Rules button.
      const from = rootRef.current?.querySelector<HTMLElement>("[data-always-trigger]")?.getBoundingClientRect();
      const to = rulesTriggerRef.current?.getBoundingClientRect();
      if (from && to && !reduce) {
        setChip({ x: from.x + from.width / 2, y: from.y, dx: to.x + to.width / 2 - (from.x + from.width / 2), dy: to.y + to.height / 2 - from.y });
        later(() => {
          setChip(null);
          setRules((r) => [rule, ...r]);
          setWash(true);
          later(() => setWash(false), 700);
        }, 560);
      } else {
        setRules((r) => [rule, ...r]);
      }
      props.onRuleChange?.({ type: "added", rule });
      if (coveredNow.length) {
        setCovered(new Set(coveredNow.map((r) => r.id)));
        later(() => {
          coveredNow.forEach((r) => {
            props.onDecision?.({
              requestId: r.id,
              outcome: "allowed",
              args: Object.fromEntries(r.args.map((a) => [a.key, a.value])),
              edited: false,
              ruleId: rule.id,
              decidedBy: r.agent.name,
              decidedAt: new Date().toISOString(),
            });
            finishRemoval(r, "allowed", false, r.agent.name);
          });
          setCovered(new Set());
        }, 1900);
      }
      setAnnounce(
        `Rule added: ${scope === "agent" ? request.agent.name : `any agent in ${workspace}`} can ${request.tool.action.charAt(0).toLowerCase()}${request.tool.action.slice(1)} without asking.${
          coveredNow.length ? ` It allowed ${coveredNow.length} waiting request${coveredNow.length > 1 ? "s" : ""}.` : ""
        }`,
      );
      deliver(request, "approved", rule.id);
    },
    [busy, deliver, finishRemoval, focused, later, props, queue, reduce, reviewer, workspace],
  );

  const moveFocus = useCallback((delta: number) => {
    const { queue: q, focusId: f } = stateRef.current;
    if (!q.length) return;
    const index = Math.max(0, q.findIndex((r) => r.id === f));
    const next = q[Math.min(q.length - 1, Math.max(0, index + delta))];
    if (next) setFocusId(next.id);
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest("input, textarea, [role='menu'], [role='dialog']")) return;
    const key = e.key.toLowerCase();
    if (key === "j") moveFocus(1);
    else if (key === "k") moveFocus(-1);
    else if (key === "a") decide("approved");
    else if (key === "d") decide("denied");
    else if (e.key === "Enter" && target === regionRef.current) decide("approved");
    else return;
    e.preventDefault();
  };

  return {
    labels, reviewer, workspace, simulated, reduce, now, queue, setQueue, rules, setRules, log,
    focusId, setFocusId, edits, setEdits, busy, covered, resolvedOpen, setResolvedOpen,
    announce, setAnnounce, chip, wash, rootRef, regionRef, rulesTriggerRef, seenIds,
    focused, queued, deliver, decide, always, moveFocus, onKeyDown,
  };
}
