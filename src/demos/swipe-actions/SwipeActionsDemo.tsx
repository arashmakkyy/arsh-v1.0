import { Archive, Star, Trash2 } from "lucide-react";
import { SwipeActions, SwipeActionsRow } from "../../components/arsh/components/swipe-actions";

export function SwipeActionsDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="overflow-hidden rounded-surface border border-border shadow-resting">
          <SwipeActions label="Inbox messages">
            {[
              { id: "1", from: "Emma Collins", subject: "Checkout flow review", time: "9:42" },
              { id: "2", from: "Marcus Johnson", subject: "Release notes draft", time: "8:15" },
              { id: "3", from: "Jasmine Brooks", subject: "Design tokens audit", time: "Yesterday" },
            ].map((message) => (
              <SwipeActionsRow
                key={message.id}
                label={message.subject}
                leading={[{ label: "Archive", icon: <Archive className="size-4" aria-hidden="true" />, tone: "neutral", onSelect: () => {} }]}
                trailing={[
                  { label: "Star", icon: <Star className="size-4" aria-hidden="true" />, tone: "accent", keepRow: true, onSelect: () => {} },
                  { label: "Delete", icon: <Trash2 className="size-4" aria-hidden="true" />, tone: "danger", onSelect: () => {} },
                ]}
              >
                <div className="flex items-center justify-between gap-4 bg-surface px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{message.from}</p>
                    <p className="truncate text-sm text-secondary">{message.subject}</p>
                  </div>
                  <span className="flex-none text-xs text-muted">{message.time}</span>
                </div>
              </SwipeActionsRow>
            ))}
          </SwipeActions>
        </div>
      </div>
    </div>
  );
}
