import * as Dialog from "@radix-ui/react-dialog";
import { Check, Link, PanelRight, Plus, X } from "lucide-react";
import { cn } from "./cn";
import type { ProjectBoardLabels } from "./labels";
import { FOCUS, TEXT_BTN } from "./ui";

export function HeaderActions({ L, showShare, shareState, onShare, showNewTask, onNewTask,
  showMarkRead, markReadDisabled, onMarkRead, panelOpen, onTogglePanel }: {
  L: ProjectBoardLabels; showShare: boolean; shareState: "idle" | "copied" | "failed";
  onShare: () => void; showNewTask: boolean; onNewTask: () => void;
  showMarkRead: boolean; markReadDisabled: boolean; onMarkRead: () => void;
  panelOpen: boolean; onTogglePanel: () => void;
}) {
  return (
    <span className="ms-auto flex shrink-0 items-center gap-2">
      {showShare ? (
        <button type="button" onClick={onShare} aria-live="polite"
          className={cn(TEXT_BTN, "border border-border bg-surface text-foreground hover:bg-surface-muted max-[599px]:hidden")}>
          {shareState === "copied" ? <Check size={16} strokeWidth={1.5} aria-hidden="true" />
            : <Link size={16} strokeWidth={1.5} aria-hidden="true" />}
          {shareState === "copied" ? L.copied : shareState === "failed" ? L.failed : L.share}
        </button>
      ) : null}
      {showMarkRead ? (
        <button type="button" disabled={markReadDisabled} onClick={onMarkRead}
          className={cn(TEXT_BTN, "border border-border bg-surface text-foreground hover:bg-surface-muted disabled:opacity-50")}>
          <Check size={16} strokeWidth={1.5} aria-hidden="true" />
          {L.markAllRead}
        </button>
      ) : null}
      {showNewTask ? (
        <button type="button" onClick={onNewTask}
          className={cn(TEXT_BTN, "bg-foreground text-background hover:opacity-90")}>
          <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
          {L.newTask}
        </button>
      ) : null}
      <button type="button" aria-label={panelOpen ? L.hideDetails : L.showDetails}
        aria-expanded={panelOpen} onClick={onTogglePanel}
        className={cn("grid h-8 w-[42px] shrink-0 place-items-center rounded-xl text-secondary transition-colors hover:bg-surface-muted hover:text-foreground max-[899px]:w-8", FOCUS,
          panelOpen && "bg-surface-muted text-foreground")}>
        <PanelRight size={16} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </span>
  );
}

export function ShortcutsDialog({ L, open, onOpenChange }: {
  L: ProjectBoardLabels; open: boolean; onOpenChange: (v: boolean) => void;
}) {
  const rows: Array<[string, string]> = [
    ["C", L.newTask], ["X", L.complete], ["Alt + ↑ / ↓", "Reorder"],
    ["Enter", "Open task"], ["Esc", L.close],
  ];
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-foreground/30" />
        <Dialog.Content aria-label={L.shortcutsTitle}
          className="fixed start-1/2 top-1/2 z-50 w-[min(420px,92vw)] -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2 rounded-2xl border border-border bg-surface p-6 shadow-xl outline-none">
          <div className="flex items-center justify-between">
            <Dialog.Title className="text-[15px] font-semibold text-foreground">{L.shortcutsTitle}</Dialog.Title>
            <Dialog.Close aria-label={L.close}
              className={cn("grid size-8 place-items-center rounded-xl text-secondary hover:bg-surface-muted", FOCUS)}>
              <X size={16} strokeWidth={1.5} aria-hidden="true" />
            </Dialog.Close>
          </div>
          <dl className="mt-4 flex flex-col gap-2.5 text-[13px] leading-[18.2px] text-secondary">
            {rows.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between">
                <dt>{v}</dt>
                <dd>
                  <kbd className="rounded-md border border-border-subtle bg-surface-muted px-1.5 py-0.5 font-sans text-xs text-foreground">
                    <bdi dir="ltr">{k}</bdi>
                  </kbd>
                </dd>
              </div>
            ))}
          </dl>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
