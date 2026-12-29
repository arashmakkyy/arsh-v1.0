import { Check, FileText } from "lucide-react";
import { Panel, PanelHeader, Shimmer, Streamed, fade } from "./panel";

const ORIGINAL =
  "hey all, pricing page is basically done i think but we still need someone to double check the numbers before friday";
const REWRITTEN =
  "The pricing page is nearly done. Could someone double-check the numbers before Friday's launch?";

export function RewriteDemo(time: number) {
  const rewriting = time >= 700 && time < 4800;
  const highlight = rewriting
    ? 1 - fade(time, 3000, 3400)
    : fade(time, 5450, 5850) + (time < 700 ? 1 : 0);
  const pillIn = fade(time, 1050, 1250) * (1 - fade(time, 2950, 3200));
  return (
    <Panel>
      <PanelHeader>
        <FileText className="size-3.5 shrink-0 text-muted" aria-hidden />
        <span className="truncate font-medium">Q4 launch notes</span>
        <span className="ms-auto shrink-0 text-muted">Edited just now</span>
      </PanelHeader>
      <div className="relative px-4 pt-3">
        <p
          dir="ltr"
          className="absolute inset-x-4 top-3"
          style={{ opacity: rewriting ? 0 : 1 }}
          aria-hidden={rewriting}
        >
          <span
            className="box-decoration-clone rounded-[3px] px-0.5 -mx-0.5"
            style={{
              backgroundColor: `color-mix(in oklab, var(--accent) ${Math.min(1, highlight) * 16}%, transparent)`,
            }}
          >
            {ORIGINAL}
          </span>
        </p>
        <p dir="ltr" style={{ opacity: rewriting ? 1 : 0 }} aria-hidden={!rewriting}>
          <span
            className="box-decoration-clone rounded-[3px] px-0.5 -mx-0.5"
            style={{
              backgroundColor: `color-mix(in oklab, var(--accent) ${Math.min(1, highlight) * 16}%, transparent)`,
            }}
          >
            <Streamed text={REWRITTEN} time={time} start={720} chunkMs={45} />
          </span>
        </p>
        <div
          className="mt-3 flex w-fit items-center gap-4 rounded-full border border-border bg-surface py-1 ps-3 pe-3.5 shadow-[0_4px_14px_oklch(0_0_0/0.08)]"
          style={{ opacity: pillIn, transform: `translateY(${(1 - pillIn) * 4}px)` }}
        >
          {time < 1050 ? (
            <Shimmer>Rewriting</Shimmer>
          ) : (
            <>
              <span className="flex items-center gap-1 font-medium text-accent">
                <Check className="size-3.5" aria-hidden />
                Accept
              </span>
              <span className="text-muted">Discard</span>
            </>
          )}
        </div>
      </div>
    </Panel>
  );
}

