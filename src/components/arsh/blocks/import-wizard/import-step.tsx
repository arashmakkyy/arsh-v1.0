import { Check, Download, Upload } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { motionTokens, pickTransition } from "./motion";
import { Footer, Heading, MUTED, PrimaryButton, RollingNumber, SecondaryButton } from "./parts";
import type { ImportResult } from "./types";

export function ImportStep(props: {
  fileName: string;
  noun: [string, string];
  total: number;
  imported: number;
  result: ImportResult;
  done: boolean;
  onDownloadSkipped: () => void;
  onRestart: () => void;
}) {
  const reduced = useReducedMotion();
  const percent = props.total === 0 ? 100 : Math.round((props.imported / props.total) * 100);
  const summary: Array<[string, number]> = [
    ["Created", props.result.created],
    ["Updated", props.result.updated],
    ["Skipped", props.result.skipped],
  ];
  return (
    <>
      <Heading
        title={
          props.done ? (
            <>
              <Check size={16} className="shrink-0 text-success" aria-hidden />
              {`${props.total} ${props.total === 1 ? props.noun[0] : props.noun[1]} imported`}
            </>
          ) : (
            <>Importing {props.noun[1]}…</>
          )
        }
      >
        <bdi dir="ltr">{props.fileName}</bdi>
      </Heading>
      <div className="grid gap-3">
        <div className="flex items-end justify-between gap-4">
          <p className="flex items-baseline gap-1.5 text-2xl leading-none font-medium tracking-[-0.02em]">
            <RollingNumber value={props.imported} />
            <span className={cn("text-sm font-normal tracking-normal", MUTED)}>
              of {props.total}
            </span>
          </p>
          <p className="flex items-baseline text-[13px] text-secondary">
            <RollingNumber value={percent} />%
          </p>
        </div>
        <div
          role="progressbar"
          aria-label="Import progress"
          aria-valuemin={0}
          aria-valuemax={props.total}
          aria-valuenow={props.imported}
          className="h-1 overflow-hidden rounded-full bg-surface-muted"
        >
          <motion.span
            className={cn(
              "block h-full rounded-full transition-colors duration-500",
              props.done
                ? "bg-success"
                : "bg-accent dark:bg-[color-mix(in_oklab,var(--accent)_88%,white)]",
            )}
            initial={false}
            animate={{ width: `${percent}%` }}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
          />
        </div>
        <dl className="grid grid-cols-3 border-t border-border">
          {summary.map(([label, value], i) => (
            <div
              key={label}
              className={cn(
                "grid gap-0.5 px-4 pt-4",
                i === 0 && "ps-0",
                i > 0 && "border-s border-border-subtle",
              )}
            >
              <dt className={cn("text-xs leading-[1.45] font-medium", MUTED)}>{label}</dt>
              <dd className="text-lg leading-[1.2] font-medium">
                <RollingNumber value={value} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <Footer>
        {props.done && (
          <>
            <SecondaryButton onClick={props.onDownloadSkipped}>
              <Download size={16} aria-hidden /> Skipped rows CSV
            </SecondaryButton>
            <PrimaryButton onClick={props.onRestart} className="ms-auto">
              <Upload size={16} aria-hidden /> Import another file
            </PrimaryButton>
          </>
        )}
      </Footer>
    </>
  );
}
