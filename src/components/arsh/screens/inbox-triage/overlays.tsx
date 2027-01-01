import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "./motion";
import type { TriageConversation } from "./types";

const SHORTCUTS: Array<[string, string]> = [
  ["J / K", "Next or previous conversation"], ["E", "Resolve or reopen"], ["H", "Snooze until tomorrow"],
  ["A", "Assign to you"], ["X", "Check for bulk actions"], ["R / N", "Reply or internal note"],
  ["Ctrl + Enter", "Send"], ["/", "Search"], ["?", "Keyboard shortcuts"], ["Esc", "Clear selection or go back"],
];

export function ShortcutsDialog({ open, onOpenChange, title }: { open: boolean; onOpenChange: (v: boolean) => void; title: string }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/30" />
        <Dialog.Content className="fixed top-1/2 start-1/2 z-50 w-[min(420px,92vw)] -translate-x-1/2 -translate-y-1/2 rounded-surface border border-border bg-surface p-5 shadow-raised outline-none">
          <Dialog.Title className="font-[family-name:var(--font-display)] text-[15px] font-medium tracking-[-0.45px]">{title}</Dialog.Title>
          <dl className="mt-4 flex flex-col">
            {SHORTCUTS.map(([keys, desc]) => (
              <div key={keys} className="flex items-center justify-between gap-4 py-1.5 text-[13px]">
                <dt className="text-secondary">{desc}</dt>
                <dd><kbd className="rounded-[5px] border border-border bg-surface-muted px-1.5 py-0.5 text-[11px] text-foreground"><bdi dir="ltr">{keys}</bdi></kbd></dd>
              </div>
            ))}
          </dl>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function UndoToast({ toast, undoLabel, onUndo }: {
  toast: { text: string; snapshot: TriageConversation[] } | null;
  undoLabel: string;
  onUndo: (snapshot: TriageConversation[]) => void;
}) {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence>
      {toast ? (
        <motion.div role="status" initial={{ opacity: 0, y: reduced ? 0 : 12 }} animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduced ? 0 : 8 }} transition={pickTransition(reduced, motionTokens.spring.snappy)}
          className="absolute bottom-6 start-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full bg-foreground py-2 ps-4 pe-2 text-[13px] text-background shadow-raised">
          <span><bdi>{toast.text}</bdi></span>
          <button type="button" className="rounded-full bg-background/15 px-3 py-1 font-medium hover:bg-background/25"
            onClick={() => onUndo(toast.snapshot)}>{undoLabel}</button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
