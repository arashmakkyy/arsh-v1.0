import { MessageCircleQuestion } from "lucide-react";
import { supportLabels } from "../labels";

/** Placeholder shown when the active view has no conversation to open. */
export function EmptyState() {
  return (
    <div className="grid flex-1 place-items-center px-6 py-12 text-center">
      <div className="flex max-w-[320px] flex-col items-center gap-2">
        <span className="grid size-11 place-items-center rounded-full bg-foreground/5 text-muted">
          <MessageCircleQuestion size={20} strokeWidth={1.7} aria-hidden="true" />
        </span>
        <p className="text-base font-medium leading-6 text-foreground">{supportLabels.thread.emptyTitle}</p>
        <p className="text-sm leading-5 text-muted">{supportLabels.thread.emptyHint}</p>
      </div>
    </div>
  );
}
