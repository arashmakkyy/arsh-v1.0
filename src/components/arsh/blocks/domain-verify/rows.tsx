import { motion, useReducedMotion } from "motion/react";
import { CopyValueButton, StatusLabel } from "./parts";
import { cn } from "./cn";
import type { DnsRecord, DomainVerifyLabels, RecordCheck, RecordStatus } from "./types";

export interface RowState {
  status: RecordStatus;
  check?: RecordCheck;
}

const MONO = "font-[family-name:var(--font-mono)] text-xs leading-[16.8px] tracking-[-0.065px]";

export function RecordRow({
  record,
  state,
  index,
  labels,
  inert,
}: {
  record: DnsRecord;
  state: RowState;
  index: number;
  labels: DomainVerifyLabels;
  inert?: boolean;
}) {
  const reduce = useReducedMotion();
  const fixLine =
    state.status === "invalid" && state.check
      ? [state.check.found ? labels.found(state.check.found) : "", state.check.fix ?? ""]
          .filter(Boolean)
          .join(" ")
      : state.check?.detail;
  return (
    <motion.li
      initial={reduce || inert ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.16, delay: reduce ? 0 : index * 0.04 }}
      aria-hidden={inert || undefined}
      className={cn(
        "border-t border-[var(--border-subtle)] py-2 first:border-t-0 @min-[544px]:min-h-12 @max-[543px]:min-h-[85.8px]",
        "@min-[544px]:grid @min-[544px]:grid-cols-[56px_152px_minmax(0,1fr)_124px] @min-[544px]:items-center @min-[544px]:gap-x-3",
        "@max-[543px]:flex @max-[543px]:flex-col",
      )}
    >
      <div className="flex items-center justify-between gap-3 @min-[544px]:contents">
        <span className={cn(MONO, "text-secondary @max-[543px]:min-w-0 @max-[543px]:flex-1")}>
          <bdi dir="ltr">{record.type}</bdi>
        </span>
        <span className="@min-[544px]:hidden">
          <StatusLabel status={state.status} labels={labels} />
        </span>
      </div>
      <span
        title={record.name}
        className={cn(MONO, "block truncate text-start text-foreground @max-[543px]:mt-[2px]")}
      >
        <bdi dir="ltr">{record.name}</bdi>
      </span>
      <span className="flex h-7 min-w-0 items-center @max-[543px]:mt-[2px]">
        <span
          title={record.value}
          className={cn(MONO, "min-w-0 truncate text-foreground")}
        >
          <bdi dir="ltr">{record.value}</bdi>
        </span>
        <span className="ms-1 shrink-0" inert={inert || undefined}>
          <CopyValueButton type={record.type} value={record.value} labels={labels} />
        </span>
      </span>
      <span className="flex justify-end @max-[543px]:hidden">
        <StatusLabel status={state.status} labels={labels} />
      </span>
      {fixLine ? (
        <p
          dir="auto"
          className="col-span-full mt-1 text-xs leading-[16.8px] text-secondary @min-[544px]:ps-[232px] @max-[543px]:mt-1.5"
        >
          <bdi>{fixLine}</bdi>
        </p>
      ) : null}
    </motion.li>
  );
}

export function TableHead({ labels }: { labels: DomainVerifyLabels }) {
  const cls =
    "text-xs leading-[16.8px] tracking-[-0.065px] text-[color-mix(in_oklab,var(--text-muted)_50%,var(--text-secondary))]";
  return (
    <div
      aria-hidden="true"
      className="grid h-8 grid-cols-[56px_152px_minmax(0,1fr)_124px] items-center gap-x-3 border-b border-[var(--border-subtle)] @max-[543px]:hidden"
    >
      <span className={cls}>{labels.type}</span>
      <span className={cls}>{labels.name}</span>
      <span className={cls}>{labels.value}</span>
      <span className={cn(cls, "text-end")}>{labels.status}</span>
    </div>
  );
}
