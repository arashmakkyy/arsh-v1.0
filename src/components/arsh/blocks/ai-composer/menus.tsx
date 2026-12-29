import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { AtSign, Camera, Check, ChevronDown, Paperclip, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { GitHubLogo, GoogleDriveLogo } from "./brand-icons";
import { cn } from "./cn";
import { ModelMark } from "./marks";
import type { AiComposerLabels, ComposerEffort, ComposerModel } from "./types";

const MENU_CLS =
  "z-50 rounded-[16px] border border-border-subtle bg-surface p-1.5 shadow-[0_16px_40px_-12px_oklch(0%_0_0/0.18),0_2px_8px_oklch(0%_0_0/0.06)] outline-none";
const ITEM_CLS =
  "flex cursor-pointer items-center gap-2.5 rounded-[11px] px-2.5 text-[13px] leading-5 text-foreground outline-none select-none data-[highlighted]:bg-surface-muted";

export type AttachAction = "upload" | "drive" | "github" | "screenshot" | "mention";

export function PlusMenu({
  labels,
  portalHost,
  onAction,
}: {
  labels: AiComposerLabels;
  portalHost: HTMLElement | null;
  onAction: (action: AttachAction) => void;
}) {
  const items: Array<{ action: AttachAction; label: string; icon: ReactNode }> = [
    { action: "upload", label: labels.uploadFile, icon: <Paperclip size={16} aria-hidden="true" className="text-secondary" /> },
    { action: "drive", label: labels.addFromDrive, icon: <GoogleDriveLogo size={16} /> },
    {
      action: "github",
      label: labels.addFromGithub,
      icon: (
        <span className="inline-flex text-foreground [&_path]:fill-current" aria-hidden="true">
          <GitHubLogo size={16} />
        </span>
      ),
    },
    { action: "screenshot", label: labels.takeScreenshot, icon: <Camera size={16} aria-hidden="true" className="text-secondary" /> },
  ];
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label={labels.addFiles}
          className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[14px] text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50 data-[state=open]:bg-surface-muted data-[state=open]:text-foreground"
        >
          <Plus size={17} aria-hidden="true" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal container={portalHost ?? undefined}>
        <DropdownMenu.Content align="start" side="top" sideOffset={8} className={cn(MENU_CLS, "min-w-[216px]")}>
          {items.map(item => (
            <DropdownMenu.Item key={item.action} className={cn(ITEM_CLS, "h-9")} onSelect={() => onAction(item.action)}>
              <span className="inline-flex w-4 shrink-0 justify-center">{item.icon}</span>
              {item.label}
            </DropdownMenu.Item>
          ))}
          <DropdownMenu.Separator className="mx-2 my-1.5 h-px bg-border-subtle" />
          <DropdownMenu.Item className={cn(ITEM_CLS, "h-9")} onSelect={() => onAction("mention")}>
            <span className="inline-flex w-4 shrink-0 justify-center">
              <AtSign size={16} aria-hidden="true" className="text-secondary" />
            </span>
            {labels.mentionFileOrDoc}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

const EFFORTS: ComposerEffort[] = ["low", "medium", "high", "xhigh", "max"];

export function ModelMenu({
  labels,
  models,
  model,
  effort,
  portalHost,
  onModel,
  onEffort,
}: {
  labels: AiComposerLabels;
  models: ComposerModel[];
  model: ComposerModel;
  effort: ComposerEffort;
  portalHost: HTMLElement | null;
  onModel: (model: ComposerModel) => void;
  onEffort: (effort: ComposerEffort) => void;
}) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label={labels.model(model.name, labels.efforts[effort])}
          className="group flex h-8 min-w-0 cursor-pointer items-center gap-1.5 rounded-[14px] ps-3 pe-2 text-[13px] leading-5 outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50 data-[state=open]:bg-surface-muted @max-[400px]:ps-2"
        >
          <ModelMark mark={model.mark} />
          <span className="truncate font-medium text-foreground @max-[400px]:hidden">
            <bdi dir="ltr">{model.short}</bdi>
          </span>
          <span className="truncate text-muted @max-[560px]:hidden">{labels.efforts[effort]}</span>
          <ChevronDown
            size={14}
            aria-hidden="true"
            className="shrink-0 text-muted transition-transform group-data-[state=open]:rotate-180"
          />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal container={portalHost ?? undefined}>
        <DropdownMenu.Content align="end" side="top" sideOffset={8} className={cn(MENU_CLS, "w-[300px] max-w-[calc(100vw-32px)]")}>
          <DropdownMenu.RadioGroup
            value={model.id}
            onValueChange={id => {
              const next = models.find(m => m.id === id);
              if (next) onModel(next);
            }}
          >
            {models.map(m => {
              const selected = m.id === model.id;
              return (
                <DropdownMenu.RadioItem
                  key={m.id}
                  value={m.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-2.5 rounded-[11px] px-2.5 py-2 outline-none select-none",
                    selected
                      ? "bg-[color-mix(in_oklab,var(--accent)_9%,var(--surface))]"
                      : "data-[highlighted]:bg-surface-muted",
                  )}
                >
                  <ModelMark mark={m.mark} />
                  <span className="min-w-0 flex-1">
                    <span className={cn("block truncate text-[13px] font-medium leading-[18px]", selected ? "text-accent" : "text-foreground")}>
                      <bdi dir="ltr">{m.name}</bdi>
                    </span>
                    <span className="block truncate text-[12px] leading-4 text-muted">
                      <bdi dir="auto">{m.note}</bdi>
                    </span>
                  </span>
                  {selected && <Check size={14} aria-hidden="true" className="shrink-0 text-accent" />}
                </DropdownMenu.RadioItem>
              );
            })}
          </DropdownMenu.RadioGroup>
          <DropdownMenu.Separator className="mx-2 my-1.5 h-px bg-border-subtle" />
          <div className="flex items-center justify-between px-2.5 pb-1.5 pt-1">
            <span className="text-[12px] leading-4 text-secondary">{labels.effort}</span>
            <span className="text-[12px] leading-4 text-muted">{labels.effortNotes[effort]}</span>
          </div>
          <div
            role="radiogroup"
            aria-label={labels.effort}
            className="flex gap-0.5 rounded-[12px] bg-surface-muted p-1"
            onKeyDown={event => {
              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
              event.preventDefault();
              const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
              const delta = (event.key === "ArrowRight") !== rtl ? 1 : -1;
              const nextIndex = Math.min(EFFORTS.length - 1, Math.max(0, EFFORTS.indexOf(effort) + delta));
              const next = EFFORTS[nextIndex] ?? effort;
              onEffort(next);
              const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]");
              buttons[nextIndex]?.focus();
            }}
          >
            {EFFORTS.map(level => {
              const selected = level === effort;
              return (
                <button
                  key={level}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => onEffort(level)}
                  className={cn(
                    "h-7 flex-1 cursor-pointer rounded-[9px] text-[12px] leading-4 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/50",
                    selected
                      ? "bg-[color-mix(in_oklab,var(--accent)_12%,var(--surface))] font-medium text-accent"
                      : "text-secondary hover:text-foreground",
                  )}
                >
                  {labels.efforts[level]}
                </button>
              );
            })}
          </div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
