import { motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { COMMENTS, ROLLOUTS, VISITORS_PER_PERCENT } from "./data";
import { Num, Orb, Swap } from "./parts";
import { PrimaryButton, Segmented, Switch } from "./controls";
import { motionTokens, pickTransition } from "./motion";

export function FlagsDetail({
  flagOn,
  rollout,
  onFlag,
  onRollout,
}: {
  flagOn: boolean;
  rollout: number;
  onFlag: (next: boolean) => void;
  onRollout: (next: number) => void;
}) {
  const reduced = useReducedMotion();
  const visitors = flagOn ? rollout * VISITORS_PER_PERCENT : 0;
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="grid gap-0.5">
          <span className="text-[13px] leading-[18.2px] font-medium">
            <bdi>New checkout</bdi>
          </span>
          <span className="text-xs leading-[16.8px] text-secondary">
            <bdi>
              <code className="font-[family-name:var(--font-mono)]" dir="ltr">new-checkout</code> in production
            </bdi>
          </span>
        </div>
        <span className="ms-auto">
          <Switch checked={flagOn} onChange={onFlag} label="New checkout" large />
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <span className="text-xs leading-[16.8px] text-secondary">
          <bdi>Rollout</bdi>
        </span>
        <div className="ms-auto">
          <Segmented
            label="Rollout"
            groupId="rollout"
            options={ROLLOUTS.map((r) => ({ id: String(r), label: `${r}%` }))}
            value={String(rollout)}
            onChange={(id) => onRollout(Number(id))}
            disabled={!flagOn}
          />
        </div>
      </div>
      <div className="relative h-2.5 overflow-hidden rounded-full bg-surface-muted" aria-hidden="true">
        <motion.span
          className="absolute inset-0 rounded-full bg-accent [transform-origin:left] rtl:[transform-origin:right]"
          initial={false}
          animate={{ scaleX: flagOn ? rollout / 100 : 0 }}
          transition={pickTransition(reduced, motionTokens.spring.smooth)}
        />
      </div>
      <p className="flex items-baseline gap-[5px] text-[13px] leading-[18.2px] text-secondary">
        <span className="text-xl leading-7 font-medium text-foreground">
          <Num value={visitors} />
        </span>
        <bdi>visitors a day see it</bdi>
      </p>
      <p className="text-xs leading-[16.8px] text-muted">
        <bdi>Changes apply without a redeploy.</bdi>
      </p>
    </div>
  );
}

export function ReviewDetail({ approved, onApprove }: { approved: boolean; onApprove: () => void }) {
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="flex items-baseline gap-x-2.5 gap-y-0.5">
          <span className="text-[13px] leading-[18.2px] font-medium">
            <Swap>{approved ? "Ready to merge" : "In review"}</Swap>
          </span>
          <span className="flex items-baseline gap-[3px] text-xs leading-[16.8px] text-secondary">
            <Num value={approved ? 3 : 2} />
            <bdi>of 3 approvals</bdi>
          </span>
        </div>
        <PrimaryButton onClick={onApprove} pressed={approved} className="ms-auto min-w-[108px]">
          <Swap swapKey={approved ? "approved" : "approve"}>
            {approved ? (
              <span className="flex items-center gap-1.5">
                <Check size={16} strokeWidth={1.5} aria-hidden="true" />
                <bdi>Approved</bdi>
              </span>
            ) : (
              <bdi>Approve</bdi>
            )}
          </Swap>
        </PrimaryButton>
      </div>
      <ul className="grid">
        {COMMENTS.map((comment) => (
          <li key={comment.author} className="flex gap-3 border-t border-border-subtle py-3">
            <Orb name={comment.orb} size={28} />
            <span className="grid min-w-0 gap-0.5">
              <span className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-[13px] leading-[18.2px] font-medium">
                  <bdi>{comment.author}</bdi>
                </span>
                <span className="text-xs leading-[16.8px] text-secondary">
                  <bdi>{comment.when}</bdi>
                </span>
              </span>
              <span className="text-[13px] leading-[18.2px] text-secondary">
                <bdi>{comment.text}</bdi>
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p className="sr-only" role="status">
        {approved ? "Approved. Three of three approvals." : ""}
      </p>
    </div>
  );
}
