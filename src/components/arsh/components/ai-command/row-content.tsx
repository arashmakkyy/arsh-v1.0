"use client";

import type { ReactNode } from "react";
import { CircleAlert, LoaderCircle, MessageSquare, RefreshCw, Zap } from "lucide-react";
import { cn } from "./cn";
import { HintKbd } from "./hint-kbd";
import { ClaudeMark } from "./marks";
import { CheckDraw, SwapIcon, SwapText } from "./swap";
import type { CommandRow } from "./rows";
import type { ActionRecord } from "./use-actions";
import type { AiCommandLabels } from "./types";

export interface RowContentProps {
  row: CommandRow;
  active: boolean;
  action?: ActionRecord;
  labels: AiCommandLabels;
}

function IconSlot({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "me-3 grid size-4 shrink-0 place-items-center transition-[color] duration-100 ease-standard",
        active ? "text-foreground" : "text-secondary",
      )}
    >
      {children}
    </span>
  );
}

function EndSlot({ children }: { children: ReactNode }) {
  return <span className="ms-auto flex shrink-0 items-center gap-1 ps-3 text-muted">{children}</span>;
}

function ActionSlot({ state }: { state: ActionRecord["state"] }) {
  return (
    <EndSlot>
      <SwapIcon iconKey={state}>
        {state === "running" ? (
          <LoaderCircle className="size-4 animate-spin text-secondary motion-reduce:animate-none" strokeWidth={1.75} />
        ) : state === "done" ? (
          <CheckDraw className="size-4 text-success" />
        ) : state === "error" ? (
          <CircleAlert className="size-4 text-danger" strokeWidth={1.75} />
        ) : null}
      </SwapIcon>
    </EndSlot>
  );
}

/** Inner content of one option row: icon, label, meta and shortcut or action status. */
export function RowContent({ row, active, action, labels }: RowContentProps) {
  if (row.kind === "action") {
    const state = action?.state ?? "idle";
    const source = row.action;
    const label =
      state === "running"
        ? source?.runningLabel ?? source?.label ?? row.label
        : state === "done"
          ? action?.result ?? source?.doneLabel ?? row.label
          : state === "error"
            ? source?.errorLabel ?? labels.actionFailed
            : row.label;
    const meta = state === "done" ? source?.doneMeta ?? row.meta : row.meta;
    const labelColor =
      state === "running" ? "text-secondary" : state === "error" ? "text-danger" : "text-foreground";
    return (
      <>
        <IconSlot active={active}>{source?.mark ?? <Zap className="size-4" strokeWidth={1.75} />}</IconSlot>
        <span className={cn("min-w-0 shrink truncate text-[13px]", labelColor)}>
          <SwapText text={label} />
        </span>
        {meta ? (
          <span className="ms-2 min-w-0 flex-[0_1000_auto] truncate text-[13px] text-muted">
            <SwapText text={meta} />
          </span>
        ) : null}
        <ActionSlot state={state} />
      </>
    );
  }

  if (row.kind === "question") {
    return (
      <>
        <IconSlot active={active}>
          <MessageSquare className="size-4" strokeWidth={1.75} />
        </IconSlot>
        <span className="min-w-0 shrink truncate text-[13px] text-foreground">{row.label}</span>
      </>
    );
  }

  if (row.kind === "retry") {
    return (
      <>
        <IconSlot active={active}>
          <RefreshCw className="size-4" strokeWidth={1.75} />
        </IconSlot>
        <span className="min-w-0 shrink truncate text-[13px] text-foreground">{row.label}</span>
      </>
    );
  }

  if (row.kind === "ask") {
    return (
      <>
        <IconSlot active={active}>
          <ClaudeMark className="size-4" />
        </IconSlot>
        <span className="min-w-0 shrink truncate text-[13px] text-foreground">{row.label}</span>
        {row.shortcut ? (
          <EndSlot>
            <HintKbd keys={row.shortcut} />
          </EndSlot>
        ) : null}
      </>
    );
  }

  return (
    <>
      <IconSlot active={active}>{row.icon ?? <Zap className="size-4" strokeWidth={1.75} />}</IconSlot>
      <span className="min-w-0 shrink truncate text-[13px] text-foreground">{row.label}</span>
      {row.meta ? (
        <span className="ms-2 min-w-0 flex-[0_1000_auto] truncate text-[13px] text-muted">{row.meta}</span>
      ) : null}
      {row.shortcut ? (
        <EndSlot>
          <HintKbd keys={row.shortcut} />
        </EndSlot>
      ) : null}
    </>
  );
}
