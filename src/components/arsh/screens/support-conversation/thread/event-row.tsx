import type { SupportDayDivider, SupportEventItem } from "../types";

/** Centered day separator with hairlines on both sides. */
export function DayDividerRow({ item }: { item: SupportDayDivider }) {
  return (
    <div className="my-3.5 flex items-center gap-3 text-xs leading-4 text-muted">
      <span aria-hidden="true" className="h-px min-w-4 flex-1 bg-border-subtle" />
      <span className="whitespace-nowrap">{item.label}</span>
      <span aria-hidden="true" className="h-px min-w-4 flex-1 bg-border-subtle" />
    </div>
  );
}

/** Centered timeline event such as an assignment, snooze or close. */
export function EventRow({ item }: { item: SupportEventItem }) {
  return (
    <div className="my-3.5 flex flex-wrap justify-center gap-1.5 text-center text-xs leading-4 text-muted">
      <span>{item.text}</span>
      {item.time ? <span className="opacity-80 tabular-nums">{item.time}</span> : null}
    </div>
  );
}
