import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown, SquarePen } from "lucide-react";
import type { AiChatHistoryItem, AiChatLabels, ChatModel } from "./types";

const menuContent =
  "z-50 min-w-[260px] rounded-2xl border border-border-subtle bg-surface-raised p-1.5 shadow-raised outline-none data-[state=open]:animate-in";
const menuItem =
  "flex h-9 cursor-pointer items-center gap-2 rounded-[10px] px-2.5 text-[13px] outline-none data-[highlighted]:bg-surface-muted";

export function ChatHeader({
  title,
  history,
  activeId,
  models,
  model,
  labels,
  onOpenChat,
  onNewChat,
  onModel,
}: {
  title: string;
  history: AiChatHistoryItem[];
  activeId: string;
  models: ChatModel[];
  model: ChatModel;
  labels: AiChatLabels;
  onOpenChat: (id: string) => void;
  onNewChat: () => void;
  onModel: (model: ChatModel) => void;
}) {
  const groups = [...new Set(history.map((h) => h.group ?? ""))];
  const ModelMark = model.mark;
  return (
    <header className="flex h-[52px] shrink-0 items-center gap-2 border-b border-border-subtle ps-[18px] pe-2.5 max-[560px]:ps-3">
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button
            type="button"
            aria-label={`${labels.chats}, current: ${title}`}
            className="flex h-8 min-w-0 items-center gap-1.5 rounded-[14px] border border-border-subtle ps-2.5 pe-2 text-[13px] font-medium text-foreground outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus data-[state=open]:border-[color-mix(in_oklab,var(--accent)_45%,transparent)] data-[state=open]:bg-[color-mix(in_oklab,var(--accent)_8%,transparent)]"
          >
            <span className="truncate">{title}</span>
            <ChevronDown aria-hidden className="size-3.5 shrink-0 text-muted" />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content align="start" sideOffset={6} className={menuContent}>
            <DropdownMenu.Item className={`${menuItem} text-foreground`} onSelect={onNewChat}>
              <SquarePen aria-hidden className="size-3.5 text-muted" />
              {labels.newChat}
            </DropdownMenu.Item>
            {groups.map((group) => (
              <DropdownMenu.Group key={group || "all"}>
                {group ? (
                  <DropdownMenu.Label className="px-2.5 pb-1 pt-2.5 text-xs text-muted">{group}</DropdownMenu.Label>
                ) : null}
                {history
                  .filter((h) => (h.group ?? "") === group)
                  .map((h) => (
                    <DropdownMenu.Item
                      key={h.id}
                      onSelect={() => onOpenChat(h.id)}
                      className={`${menuItem} ${h.id === activeId ? "bg-[color-mix(in_oklab,var(--accent)_10%,transparent)] text-accent data-[highlighted]:bg-[color-mix(in_oklab,var(--accent)_14%,transparent)]" : "text-foreground"}`}
                    >
                      <span className="min-w-0 flex-1 truncate">{h.title}</span>
                      {h.id === activeId ? <Check aria-hidden className="size-3.5 shrink-0" /> : null}
                    </DropdownMenu.Item>
                  ))}
              </DropdownMenu.Group>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      <div className="flex-1" />
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button
            type="button"
            aria-label={`${labels.model}: ${model.name}`}
            className="flex h-8 shrink-0 items-center gap-1.5 rounded-[14px] border border-border-subtle ps-2.5 pe-2 text-[13px] text-foreground outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus data-[state=open]:border-[color-mix(in_oklab,var(--accent)_45%,transparent)] data-[state=open]:bg-[color-mix(in_oklab,var(--accent)_8%,transparent)]"
          >
            <ModelMark size={15} />
            <bdi dir="ltr">{model.name}</bdi>
            <ChevronDown aria-hidden className="size-3.5 text-muted" />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content align="end" sideOffset={6} className={menuContent}>
            <DropdownMenu.RadioGroup value={model.id} onValueChange={(id) => { const m = models.find((x) => x.id === id); if (m) onModel(m); }}>
              {models.map((m) => {
                const M = m.mark;
                const selected = m.id === model.id;
                return (
                  <DropdownMenu.RadioItem
                    key={m.id}
                    value={m.id}
                    className={`${menuItem} ${selected ? "bg-[color-mix(in_oklab,var(--accent)_10%,transparent)] text-accent data-[highlighted]:bg-[color-mix(in_oklab,var(--accent)_14%,transparent)]" : "text-foreground"}`}
                  >
                    <M size={15} />
                    <bdi dir="ltr" className="flex-1">{m.name}</bdi>
                    {m.note ? <span className="text-xs text-muted"><bdi dir="ltr">{m.note}</bdi></span> : null}
                    {selected ? <Check aria-hidden className="size-3.5 shrink-0" /> : <span className="size-3.5 shrink-0" />}
                  </DropdownMenu.RadioItem>
                );
              })}
            </DropdownMenu.RadioGroup>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      <button
        type="button"
        aria-label={labels.newChat}
        title={labels.newChat}
        onClick={onNewChat}
        className="flex size-8 shrink-0 items-center justify-center rounded-[10px] text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus"
      >
        <SquarePen aria-hidden className="size-4" />
      </button>
    </header>
  );
}
