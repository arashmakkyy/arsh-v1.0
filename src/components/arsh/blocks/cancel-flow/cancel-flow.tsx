import { RotateCcw } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { cn } from "./cn";
import { ConfirmStep, CancelledStep, OutcomeStep } from "./confirm-step";
import { offerFor } from "./data";
import { OfferStep } from "./offer-step";
import { Badge, Bidi, Btn, Stepper } from "./parts";
import { ReasonStep } from "./reason-step";
import { DEFAULT_LABELS, type CancelFlowProps, type CancelReasonId } from "./types";

export type { CancelFlowLabels, CancelFlowProps, CancelReasonId } from "./types";

type Stage = "reason" | "offer" | "confirm" | "accepted" | "kept" | "cancelled";
const STEP_INDEX: Record<Stage, number> = {
  reason: 0,
  offer: 1,
  confirm: 2,
  accepted: 3,
  kept: 3,
  cancelled: 3,
};

export function CancelFlow({ labels: overrides, className, onAcceptOffer, onCancel, onKeepPlan }: CancelFlowProps) {
  const labels = { ...DEFAULT_LABELS, ...overrides };
  const reduce = useReducedMotion();
  const [stage, setStage] = useState<Stage>("reason");
  const [direction, setDirection] = useState(1);
  const [reason, setReason] = useState<CancelReasonId | null>(null);
  const [note, setNote] = useState("");
  const [months, setMonths] = useState(2);
  const [announcement, setAnnouncement] = useState("");

  const go = (next: Stage, dir: number, message: string) => {
    setDirection(dir);
    setStage(next);
    setAnnouncement(message);
  };

  const offer = reason ? offerFor(reason, months) : null;
  const badge =
    stage === "accepted" && offer
      ? { text: offer.badge, tone: offer.badgeTone }
      : stage === "cancelled"
        ? { text: "Ends Oct 14", tone: "warning" }
        : { text: labels.renews, tone: "neutral" };

  const undo = () => {
    setReason(null);
    setNote("");
    setMonths(2);
    go("reason", -1, "Change undone. Back to the first step.");
  };

  return (
    <div className="@container mx-auto w-full max-w-[640px]">
    <section
      aria-label={labels.plan}
      className={cn(
        "w-full rounded-[24px] border border-border bg-surface p-5 font-sans text-foreground antialiased @max-[520px]:rounded-none @max-[520px]:border-0 @max-[520px]:bg-transparent @max-[520px]:px-4 @max-[520px]:py-[18px]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-4 @max-[520px]:flex-col @max-[520px]:items-start @max-[520px]:gap-2">
        <div>
          <p className="text-[13px] leading-[18.85px] font-medium">{labels.plan}</p>
          <p className="text-xs leading-[17px] text-muted">
            <Bidi>{labels.planDetail}</Bidi>
          </p>
        </div>
        <Badge tone={badge.tone}>{badge.text}</Badge>
      </div>

      <Stepper
        steps={labels.steps}
        current={STEP_INDEX[stage]}
        doneLabel={labels.done}
        complete={stage === "accepted" || stage === "kept" || stage === "cancelled"}
      />

      <div className="mt-7 overflow-hidden">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={stage + (stage === "accepted" ? reason : "")}
            initial={{ opacity: 0, x: reduce ? 0 : direction * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: reduce ? 0 : direction * -24 }}
            transition={{ duration: reduce ? 0.12 : 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            {stage === "reason" && (
              <ReasonStep
                labels={labels}
                reason={reason}
                note={note}
                onReason={setReason}
                onNote={setNote}
                onContinue={() =>
                  reason && go("offer", 1, "Step 2 of 3: an offer based on your reason.")
                }
              />
            )}
            {stage === "offer" && reason && (
              <OfferStep
                labels={labels}
                reason={reason}
                note={note}
                months={months}
                onMonths={(m) => {
                  setMonths(m);
                  setAnnouncement(
                    `Pause for ${m} ${m === 1 ? "month" : "months"}. Billing resumes on ${offerFor("unused", m).rows[1]?.[1]}.`,
                  );
                }}
                onBack={() => go("reason", -1, "Step 1 of 3: choose a reason.")}
                onCancel={() => go("confirm", 1, "Step 3 of 3: confirm cancellation.")}
                onAccept={() => {
                  if (offer) go("accepted", 1, offer.announcement);
                  onAcceptOffer?.(reason, months, note);
                }}
              />
            )}
            {stage === "confirm" && (
              <ConfirmStep
                labels={labels}
                onBack={() => go("offer", -1, "Step 2 of 3: an offer based on your reason.")}
                onKeep={() => {
                  go("kept", 1, "Nothing changed. Your Team plan stays active.");
                  onKeepPlan?.();
                }}
                onCancelled={() => {
                  go("cancelled", 1, "Your plan ends on Oct 14. Here is what happens next.");
                  onCancel?.(reason, note);
                }}
              />
            )}
            {stage === "accepted" && offer && (
              <OutcomeStep
                title={offer.outcomeTitle}
                body={offer.outcomeBody}
                rows={offer.rows}
                action={
                  <Btn variant="secondary" onClick={undo}>
                    <RotateCcw size={15} strokeWidth={1.5} aria-hidden className="rtl:-scale-x-100" />
                    {labels.undo}
                  </Btn>
                }
              />
            )}
            {stage === "kept" && (
              <OutcomeStep
                title="Your Team plan stays active"
                body="Nothing changed. Your projects, members and integrations carry on as before."
                rows={[
                  ["Plan", "Team, 8 seats"],
                  ["Next invoice", "Oct 14, 2026"],
                  ["Amount", "$96.00"],
                ]}
                note="No changes were made."
                action={<Btn onClick={undo}>{labels.startOver}</Btn>}
              />
            )}
            {stage === "cancelled" && <CancelledStep labels={labels} onReactivate={undo} />}
          </motion.div>
        </AnimatePresence>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </section>
    </div>
  );
}

export default CancelFlow;
