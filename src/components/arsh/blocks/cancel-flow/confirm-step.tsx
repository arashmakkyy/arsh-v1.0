import { ArrowLeft, CalendarCheck, CircleDot, Download, RotateCcw, Trash2 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { cn } from "./cn";
import { IMPACTS, TIMELINE } from "./data";
import { HoldButton } from "./hold-button";
import { Bidi, Btn, Footer, OutcomeRows, StepHeader } from "./parts";
import type { CancelFlowLabels } from "./types";

const backIcon = (
  <ArrowLeft size={15} strokeWidth={1.5} aria-hidden className="rtl:-scale-x-100" />
);

const IMPACT_ICONS = [CalendarCheck, CircleDot, Trash2];

export function ConfirmStep({
  labels,
  onBack,
  onKeep,
  onCancelled,
}: {
  labels: CancelFlowLabels;
  onBack: () => void;
  onKeep: () => void;
  onCancelled: () => void;
}) {
  const [holding, setHolding] = useState(false);
  return (
    <div>
      <StepHeader title={labels.confirmTitle} body={labels.confirmBody} />
      <ul className="mt-[17px]">
        {IMPACTS.map((item, i) => {
          const Icon = IMPACT_ICONS[i] ?? CircleDot;
          return (
            <li
              key={item.title}
              className={cn(
                "flex gap-3",
                i === 0 && "pb-3",
                i === 1 && "border-t border-border-subtle py-3",
                i === 2 && "border-t border-border-subtle pt-3",
              )}
            >
              <Icon
                size={16}
                strokeWidth={1.5}
                aria-hidden
                className={cn("mt-[1px] shrink-0", item.tone === "danger" ? "text-[var(--tone-rose)]" : "text-secondary")}
              />
              <div>
                <p className="text-[13px] leading-[18.85px] font-medium text-foreground">
                  <Bidi>{item.title}</Bidi>
                </p>
                <p className="pt-[2px] text-xs leading-[17px] text-muted">
                  <Bidi>{item.body}</Bidi>
                </p>
              </div>
            </li>
          );
        })}
      </ul>
      <Footer>
        <Btn onClick={onBack}>
          {backIcon}
          {labels.back}
        </Btn>
        <span className="flex-1 @max-[520px]:hidden" />
        <Btn variant="outline" onClick={onKeep} className="@max-[520px]:flex-1">
          {labels.keepPlan}
        </Btn>
        <HoldButton
          label={labels.holdToCancel}
          onComplete={onCancelled}
          onHoldingChange={setHolding}
          className="@max-[520px]:flex-1"
        />
      </Footer>
      <p id="cancel-flow-hold-hint" className="pt-2 text-end text-xs leading-[17px] text-muted">
        {holding ? labels.keepHolding : labels.holdHint}
      </p>
    </div>
  );
}

export function OutcomeStep({
  title,
  body,
  rows,
  note,
  action,
}: {
  title: string;
  body: string;
  rows: Array<[string, string]>;
  note?: string;
  action: React.ReactNode;
}) {
  return (
    <div>
      <StepHeader title={title} body={body} />
      <OutcomeRows rows={rows} note={note} />
      <Footer>
        <span className="flex-1" />
        {action}
      </Footer>
    </div>
  );
}

export function CancelledStep({ labels, onReactivate }: { labels: CancelFlowLabels; onReactivate: () => void }) {
  const reduce = useReducedMotion();
  return (
    <div>
      <StepHeader
        title="Your plan ends on Oct 14"
        body="Thanks for building with us. A confirmation is on its way to sofia@halcyon.studio."
      />
      <h3 className="mt-[19px] text-[13px] leading-[14px] font-medium text-foreground">What happens next</h3>
      <ol className="mt-[13px]">
        {TIMELINE.map((item, i) => (
          <motion.li
            key={item.title}
            initial={{ opacity: 0, y: reduce ? 0 : 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduce ? 0 : i * 0.08, duration: 0.25 }}
            className="grid grid-cols-[56px_16px_1fr] gap-x-3 pb-[20px] last:pb-0"
          >
            <span className="text-xs leading-[17px] text-muted">
              <Bidi>{item.date}</Bidi>
            </span>
            <span className="relative flex justify-center">
              {i < TIMELINE.length - 1 && (
                <span aria-hidden className="absolute top-[18px] bottom-[-14px] w-px bg-border" />
              )}
              {item.done ? (
                <span className="grid size-4 place-items-center rounded-full bg-success text-surface">
                  <svg viewBox="0 0 10 10" className="size-[9px]" fill="none" aria-hidden>
                    <path d="M1.5 5.2 4 7.5 8.5 2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </span>
              ) : (
                <span aria-hidden className="mt-[3px] size-[9px] rounded-full border border-border-strong bg-surface" />
              )}
            </span>
            <span>
              <span className="block text-[13px] leading-[18.85px] font-medium text-foreground">
                {item.title}
                {item.done && <span className="sr-only">, {labels.done}</span>}
              </span>
              <span className="block text-xs leading-[17px] text-muted">
                <Bidi>{item.body}</Bidi>
              </span>
            </span>
          </motion.li>
        ))}
      </ol>
      <Footer>
        <Btn variant="outline">
          <Download size={15} strokeWidth={1.5} aria-hidden />
          {labels.exportData}
        </Btn>
        <span className="flex-1" />
        <Btn variant="outline" onClick={onReactivate}>
          <RotateCcw size={15} strokeWidth={1.5} aria-hidden className="rtl:-scale-x-100" />
          {labels.reactivate}
        </Btn>
      </Footer>
    </div>
  );
}
