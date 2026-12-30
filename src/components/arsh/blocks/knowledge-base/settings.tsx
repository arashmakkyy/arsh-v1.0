import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import * as Popover from "@radix-ui/react-popover";
import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown, Globe, Plus, SlidersHorizontal, Upload } from "lucide-react";
import { SourceMark } from "./marks";
import { Slider, Switch } from "./parts";
import type { RetrievalSettings, SourceKind } from "./types";

const menuItem =
  "flex h-[30px] cursor-pointer items-center gap-2 rounded-2xl px-2 text-[13px] leading-[18.85px] tracking-[-0.07px] text-foreground outline-none data-[highlighted]:bg-surface-muted";

export function AddSourceMenu({
  onAdd,
  onUpload,
}: {
  onAdd: (kind: SourceKind) => void;
  onUpload: () => void;
}) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="flex h-8 items-center gap-2 rounded-[13px] border border-border-subtle bg-surface px-2.5 text-[13px] font-medium tracking-normal text-foreground outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] @max-[440px]:h-11"
        >
          <Plus size={16} className="text-secondary" aria-hidden />
          Add source
          <ChevronDown size={16} className="text-muted" aria-hidden />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 w-[189px] rounded-[20px] border border-border bg-surface p-1 shadow-[0_8px_24px_-8px_oklch(0%_0_0/0.1),0_1px_3px_oklch(0%_0_0/0.035)]"
        >
          <DropdownMenu.Item className={menuItem} onSelect={() => onAdd("pdf")}>
            <SourceMark kind="pdf" size={16} /> PDF document
          </DropdownMenu.Item>
          <DropdownMenu.Item className={menuItem} onSelect={() => onAdd("notion")}>
            <SourceMark kind="notion" size={16} /> Notion page
          </DropdownMenu.Item>
          <DropdownMenu.Item className={menuItem} onSelect={() => onAdd("drive")}>
            <SourceMark kind="drive" size={16} /> Google Drive doc
          </DropdownMenu.Item>
          <DropdownMenu.Item className={menuItem} onSelect={() => onAdd("web")}>
            <Globe size={16} className="text-secondary" aria-hidden /> Website crawl
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="mx-2 my-1 h-px bg-border-subtle" />
          <DropdownMenu.Item className={menuItem} onSelect={onUpload}>
            <Upload size={16} className="text-secondary" aria-hidden /> Upload from computer
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

function ToggleRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className="min-w-0 text-start outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] rounded-md"
      >
        <span className="block text-[13px] leading-[18.85px] tracking-[-0.07px] text-foreground">
          {label}
        </span>
        <span className="block text-xs leading-[17.4px] tracking-[-0.07px] text-muted">
          {hint}
        </span>
      </button>
      <Switch checked={checked} onChange={onChange} label={label} />
    </div>
  );
}

export function SettingsPopover({
  settings,
  onChange,
  models,
  dirty,
  onReindex,
}: {
  settings: RetrievalSettings;
  onChange: (s: RetrievalSettings) => void;
  models: { value: string; label: string }[];
  dirty: boolean;
  onReindex: () => void;
}) {
  const set = (patch: Partial<RetrievalSettings>) => {
    const next = { ...settings, ...patch };
    next.overlap = Math.min(next.overlap, Math.floor(next.chunkSize / 2));
    onChange(next);
  };
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label="Retrieval settings"
          className="grid h-8 w-[42px] place-items-center rounded-[13px] border border-border-subtle bg-surface text-foreground outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)] @max-[440px]:h-11 @max-[440px]:w-11"
        >
          <SlidersHorizontal size={16} aria-hidden />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          className="z-50 w-[336px] max-w-[calc(100vw-32px)] rounded-[20px] border border-border bg-surface p-4 pb-[18px] shadow-[0_8px_24px_-8px_oklch(0%_0_0/0.1),0_1px_3px_oklch(0%_0_0/0.035)] outline-none"
        >
          <p className="text-[13px] leading-[18.85px] font-medium tracking-[-0.07px] text-foreground">
            Retrieval settings
          </p>
          <div className="mt-[15px] grid gap-[19px]">
            <Slider
              label="Chunk size"
              value={settings.chunkSize}
              min={128}
              max={2048}
              step={32}
              display={`${settings.chunkSize} tokens`}
              onChange={(v) => set({ chunkSize: v })}
            />
            <Slider
              label="Overlap"
              value={settings.overlap}
              min={0}
              max={256}
              step={8}
              display={`${settings.overlap} tokens`}
              onChange={(v) => set({ overlap: v })}
            />
            <Slider
              label="Top k"
              value={settings.topK}
              min={1}
              max={10}
              step={1}
              display={`${settings.topK}`}
              onChange={(v) => set({ topK: v })}
            />
          </div>
          <div className="mt-[23px] grid gap-[2px]">
            <ToggleRow
              label="Hybrid search"
              hint="Blend keyword matches with vectors"
              checked={settings.hybrid}
              onChange={(v) => set({ hybrid: v })}
            />
            <ToggleRow
              label="Reranking"
              hint="Re-score the top 20 with a cross-encoder"
              checked={settings.rerank}
              onChange={(v) => set({ rerank: v })}
            />
          </div>
          <div className="mt-4">
            <label
              htmlFor="kb-embedding-model"
              className="text-[13px] leading-[18.85px] font-medium tracking-[-0.07px] text-foreground"
            >
              Embedding model
            </label>
            <Select.Root
              value={settings.embeddingModel}
              onValueChange={(v) => set({ embeddingModel: v })}
            >
              <Select.Trigger
                id="kb-embedding-model"
                className="mt-2 flex h-[38px] w-full items-center justify-between gap-2 rounded-[14px] border border-border-strong bg-surface px-3 text-[13px] tracking-[-0.07px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
              >
                <Select.Value />
                <Select.Icon>
                  <ChevronDown size={16} className="text-muted" aria-hidden />
                </Select.Icon>
              </Select.Trigger>
              <Select.Portal>
                <Select.Content
                  position="popper"
                  sideOffset={6}
                  className="z-50 w-[var(--radix-select-trigger-width)] rounded-2xl border border-border bg-surface p-1 shadow-[0_8px_24px_-8px_oklch(0%_0_0/0.1),0_1px_3px_oklch(0%_0_0/0.035)]"
                >
                  <Select.Viewport>
                    {models.map((m) => (
                      <Select.Item
                        key={m.value}
                        value={m.value}
                        className="flex h-[34px] cursor-pointer items-center justify-between gap-2 rounded-xl px-2 text-[13px] tracking-[-0.07px] text-foreground outline-none data-[highlighted]:bg-surface-muted"
                      >
                        <Select.ItemText>{m.label}</Select.ItemText>
                        <Select.ItemIndicator>
                          <Check size={15} className="text-accent" aria-hidden />
                        </Select.ItemIndicator>
                      </Select.Item>
                    ))}
                  </Select.Viewport>
                </Select.Content>
              </Select.Portal>
            </Select.Root>
          </div>
          {dirty && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-[14px] bg-surface-muted px-3 py-2.5">
              <p className="text-xs leading-[17.4px] text-secondary">
                Chunking changed. Re-index to apply.
              </p>
              <button
                type="button"
                onClick={onReindex}
                className="h-8 shrink-0 rounded-[13px] bg-accent px-3 text-[13px] font-medium text-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-outline)]"
              >
                Re-index
              </button>
            </div>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
