import { AnimatePresence, motion } from "motion/react";
import { FocusCard } from "./focus-card";
import { Kbd, RollingNumber, tonePillStyle } from "./marks";
import { EmptyState, QueueRow, RulesPopover } from "./parts";
import { ResolvedLog, ResolvedToggle } from "./resolved";
import { sampleRequests } from "./sample-data";
import type { AgentApprovalsProps } from "./types";
import { useApprovals } from "./use-approvals";

export function AgentApprovals(props: AgentApprovalsProps) {
  const {
    labels, workspace, simulated, reduce, now, queue, setQueue, rules, setRules, log,
    setFocusId, edits, setEdits, busy, covered, resolvedOpen, setResolvedOpen,
    announce, setAnnounce, chip, wash, rootRef, regionRef, rulesTriggerRef, seenIds,
    focused, queued, deliver, decide, always, onKeyDown,
  } = useApprovals(props);
  return (
    <section
      ref={rootRef}
      aria-label={props.title ?? "Approvals"}
      onKeyDown={onKeyDown}
      className={`@container relative mx-auto w-full max-w-[640px] rounded-[24px] border border-border bg-surface text-foreground max-[540px]:rounded-none max-[540px]:border-0 ${props.className ?? ""}`}
    >
      <div className="flex items-center gap-2.5 px-5 pt-[14px] max-[540px]:px-4">
        <h2 className="font-display text-[15px] font-medium leading-[16.5px]">{props.title ?? "Approvals"}</h2>
        <span
          className="inline-flex h-[22px] items-center gap-1 rounded-full border px-2 text-xs font-medium leading-4"
          style={tonePillStyle(queue.length ? "var(--warning)" : "var(--text-muted)")}
        >
          <RollingNumber value={queue.length} />
          {labels.pending}
        </span>
        <span className="ms-auto">
          <RulesPopover
            rules={rules}
            labels={labels}
            workspace={workspace}
            triggerRef={rulesTriggerRef}
            wash={wash}
            onRemove={(rule) => {
              setRules((r) => r.filter((x) => x.id !== rule.id));
              props.onRuleChange?.({ type: "removed", rule });
              setAnnounce(`Rule removed: ${rule.tool.action}.`);
            }}
          />
        </span>
      </div>

      <div ref={regionRef} tabIndex={-1} className="px-5 pt-3.5 outline-none max-[540px]:px-4">
        {focused ? (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={focused.id}
              initial={{ opacity: 0, y: reduce ? 0 : 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <FocusCard
                request={focused}
                labels={labels}
                workspace={workspace}
                now={now || Date.now()}
                values={edits[focused.id] ?? {}}
                busy={busy}
                simulated={simulated}
                onEdit={(key, value) => {
                  setEdits((e) => ({ ...e, [focused.id]: { ...e[focused.id], [key]: value } }));
                  setAnnounce(`${focused.args.find((a) => a.key === key)?.label} edited.`);
                }}
                onRestore={(key) =>
                  setEdits((e) => {
                    const next = { ...e[focused.id] };
                    delete next[key];
                    return { ...e, [focused.id]: next };
                  })
                }
                onDecide={decide}
                onAlways={always}
                onRetry={() => busy?.stage === "error" && deliver(focused, busy.outcome)}
              />
            </motion.div>
          </AnimatePresence>
        ) : (
          <EmptyState
            labels={labels}
            action={
              !props.requests ? (
                <button
                  type="button"
                  onClick={() => {
                    const fresh = sampleRequests();
                    seenIds.current = new Set(fresh.map((r) => r.id));
                    setQueue(fresh);
                    setFocusId(fresh[0]?.id ?? null);
                    setEdits({});
                  }}
                  className="mt-4 h-8 rounded-[13px] border border-border px-3 text-[13px] font-medium transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent"
                >
                  {labels.restoreSample}
                </button>
              ) : undefined
            }
          />
        )}

        {queued.length > 0 && (
          <ul className="mt-[18px]">
            <AnimatePresence initial={false}>
              {queued.map((request) => (
                <QueueRow
                  key={request.id}
                  request={request}
                  labels={labels}
                  covered={covered.has(request.id)}
                  onFocus={() => setFocusId(request.id)}
                />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>

      <div className="mt-2.5 border-t border-border-subtle px-2.5 pb-2.5 pt-2 max-[540px]:px-1.5">
        <div className="flex items-center">
          <ResolvedToggle
            count={log.length}
            open={resolvedOpen}
            labels={labels}
            onToggle={() => setResolvedOpen((o) => !o)}
          />
          <span className="ms-auto flex items-center gap-3 pe-2 text-xs text-muted max-[540px]:hidden" aria-hidden>
            <span className="flex items-center gap-1">
              <Kbd>J</Kbd>
              <Kbd>K</Kbd>
              <span className="ms-0.5">{labels.move}</span>
            </span>
            <span className="flex items-center gap-1">
              <Kbd>A</Kbd>
              <span className="ms-0.5">{labels.approve}</span>
            </span>
            <span className="flex items-center gap-1">
              <Kbd>D</Kbd>
              <span className="ms-0.5">{labels.deny}</span>
            </span>
          </span>
        </div>
        <AnimatePresence initial={false}>
          {resolvedOpen && (
            <motion.div
              id="agent-approvals-resolved"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <ResolvedLog entries={log} labels={labels} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {chip && (
        <motion.span
          aria-hidden
          initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
          animate={{ x: chip.dx, y: chip.dy, scale: 0.4, opacity: 0.9 }}
          transition={{ duration: 0.56, ease: [0.45, 0, 0.2, 1] }}
          className="pointer-events-none fixed z-[60] h-5 w-9 -translate-x-1/2 rounded-full border"
          style={{
            insetInlineStart: chip.x,
            top: chip.y,
            ...tonePillStyle("var(--accent)"),
          }}
        />
      )}
      <span className="sr-only" role="status" aria-live="polite">
        {announce}
      </span>
    </section>
  );
}

export default AgentApprovals;
