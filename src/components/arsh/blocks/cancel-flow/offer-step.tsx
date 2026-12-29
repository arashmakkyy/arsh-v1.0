import { ArrowLeft, Minus, Plus } from "lucide-react";
import { RESUME, offerFor } from "./data";
import { Bidi, Btn, Checks, EmmaAvatar, Footer, Panel, RollingValue, StepHeader } from "./parts";
import type { CancelFlowLabels, CancelReasonId } from "./types";

const backIcon = (
  <ArrowLeft size={15} strokeWidth={1.5} aria-hidden className="rtl:-scale-x-100" />
);

export function OfferStep({
  labels,
  reason,
  note,
  months,
  onMonths,
  onBack,
  onCancel,
  onAccept,
}: {
  labels: CancelFlowLabels;
  reason: CancelReasonId;
  note: string;
  months: number;
  onMonths: (m: number) => void;
  onBack: () => void;
  onCancel: () => void;
  onAccept: () => void;
}) {
  const offer = offerFor(reason, months);
  const setMonths = (m: number) => onMonths(Math.min(3, Math.max(1, m)));
  return (
    <div>
      <StepHeader title={offer.title} body={offer.body} />
      <Panel>
        <div className="flex items-center justify-between gap-4">
          {reason === "unused" ? (
            <>
              <div
                role="spinbutton"
                tabIndex={0}
                aria-label="Pause length"
                aria-valuemin={1}
                aria-valuemax={3}
                aria-valuenow={months}
                aria-valuetext={`${months} ${months === 1 ? "month" : "months"}, billing resumes on ${RESUME[months - 1]}`}
                onKeyDown={(e) => {
                  if (["ArrowUp", "ArrowRight"].includes(e.key)) setMonths(months + 1);
                  else if (["ArrowDown", "ArrowLeft"].includes(e.key)) setMonths(months - 1);
                  else if (e.key === "Home") setMonths(1);
                  else if (e.key === "End") setMonths(3);
                  else return;
                  e.preventDefault();
                }}
                className="flex items-baseline gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
              >
                <span className="font-display text-xl leading-5 tracking-[-0.03em] text-foreground">
                  <RollingValue value={offer.price} />
                </span>
                <span className="text-[13px] text-secondary">{offer.suffix}</span>
              </div>
              <div className="flex gap-2">
                <Btn
                  variant="outline"
                  aria-label="Pause one month less"
                  disabled={months <= 1}
                  onClick={() => setMonths(months - 1)}
                  className="w-[42px] rounded-[13px] px-0 disabled:opacity-40"
                >
                  <Minus size={15} strokeWidth={1.5} aria-hidden />
                </Btn>
                <Btn
                  variant="outline"
                  aria-label="Pause one month more"
                  disabled={months >= 3}
                  onClick={() => setMonths(months + 1)}
                  className="w-[42px] rounded-[13px] px-0 disabled:opacity-40"
                >
                  <Plus size={15} strokeWidth={1.5} aria-hidden />
                </Btn>
              </div>
            </>
          ) : (
            <>
              <p className="flex items-baseline gap-2">
                <span className="font-display text-xl leading-5 tracking-[-0.03em] text-foreground">
                  <RollingValue value={offer.price} />
                </span>
                <span className="text-[13px] text-secondary">{offer.suffix}</span>
              </p>
              <p className="text-[13px] text-muted">
                <span className="sr-only">Instead of </span>
                <s>
                  <Bidi>$96</Bidi>
                </s>
              </p>
            </>
          )}
        </div>
        {reason === "feature" && (
          <div className="mt-4 flex items-start gap-3 border-t border-border-subtle pt-4">
            <EmmaAvatar />
            <div className="min-w-0 text-[13px] leading-[18.85px]">
              <p className="font-medium text-foreground">
                Emma Collins <span className="font-normal text-muted">Product lead</span>
              </p>
              <p className="text-secondary">
                <Bidi>
                  {note.trim()
                    ? `Your note: “${note.trim()}”`
                    : "No note yet. Go back to add one, or Emma will ask when she replies."}
                </Bidi>
              </p>
            </div>
          </div>
        )}
        <Checks items={offer.checks} />
      </Panel>
      <Footer>
        <Btn onClick={onBack} className="@max-[520px]:order-1 @max-[520px]:basis-full @max-[520px]:justify-start">
          {backIcon}
          {labels.back}
        </Btn>
        <span className="flex-1 @max-[520px]:hidden" />
        <Btn onClick={onCancel} className="@max-[520px]:order-2 @max-[520px]:basis-[calc(50%-4px)]">
          {labels.continueToCancel}
        </Btn>
        <Btn variant="primary" onClick={onAccept} className="@max-[520px]:order-3 @max-[520px]:basis-[calc(50%-4px)]">
          <Bidi>{offer.cta}</Bidi>
        </Btn>
      </Footer>
    </div>
  );
}

