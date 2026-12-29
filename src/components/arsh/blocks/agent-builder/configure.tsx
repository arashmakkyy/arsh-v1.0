import { useRef, useState } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { AnimatePresence } from "motion/react";
import { Check, ChevronDown, Plus } from "lucide-react";
import { cn } from "./cn";
import { SwapText, ToolSwitch } from "./parts";
import { FileRow } from "./file-row";
import type { AgentBuilderLabels, AgentConfig, AgentModel, AgentTool } from "./types";

interface ConfigureProps {
  config: AgentConfig;
  models: AgentModel[];
  tools: AgentTool[];
  labels: AgentBuilderLabels;
  maxInstructions: number;
  accept: string;
  onChange: (config: AgentConfig) => void;
  onAddFiles: (files: File[]) => void;
  onRemoveFile: (id: string) => void;
  onRetryFile: (id: string) => void;
}

const sectionHead = "flex h-8 items-center justify-between gap-3";
const sectionTitle = "text-[13px] leading-5 font-medium text-foreground";
const sectionMeta = "text-xs leading-4 text-muted";

export function ConfigureView(props: ConfigureProps) {
  const { config, models, tools, labels, maxInstructions, accept } = props;
  const model = models.find(m => m.id === config.modelId) ?? models[0];
  const onCount = tools.filter(t => config.tools.includes(t.id)).length;
  const fileInput = useRef<HTMLInputElement>(null);
  const [portalHost, setPortalHost] = useState<HTMLDivElement | null>(null);
  const over = config.instructions.length > maxInstructions * 0.9;

  return (
    <div ref={setPortalHost} className="flex flex-col gap-4 px-6 py-4 @max-[480px]:px-4">
      <div className="flex h-9 items-center justify-between gap-3">
        <span className={sectionTitle}>{labels.model}</span>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button
              type="button"
              aria-label={labels.model}
              className="group flex h-9 w-[216px] shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface ps-3 pe-2.5 text-[13px] leading-5 text-foreground outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50 data-[state=open]:bg-surface-muted @max-[480px]:w-[184px]"
            >
              <span className="flex shrink-0 items-center">{model?.mark}</span>
              <SwapText text={model?.name ?? ""} className="min-w-0 flex-1 truncate text-start" />
              <ChevronDown size={14} aria-hidden="true" className="shrink-0 text-muted transition-transform group-data-[state=open]:rotate-180" />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal container={portalHost ?? undefined}>
            <DropdownMenu.Content
              align="end"
              sideOffset={6}
              className="z-50 w-[272px] rounded-[20px] border border-border bg-surface p-[5px] shadow-floating outline-none"
            >
              <DropdownMenu.RadioGroup
                value={config.modelId}
                onValueChange={modelId => props.onChange({ ...config, modelId })}
              >
                {models.map(m => {
                  const selected = m.id === config.modelId;
                  return (
                    <DropdownMenu.RadioItem
                      key={m.id}
                      value={m.id}
                      className={cn(
                        "flex h-9 cursor-pointer items-center gap-2 rounded-[15px] px-2.5 text-[13px] leading-5 outline-none select-none",
                        selected
                          ? "bg-[color-mix(in_oklab,var(--accent)_8%,var(--surface))] text-accent"
                          : "text-foreground data-[highlighted]:bg-surface-muted",
                      )}
                    >
                      <span className="flex shrink-0 items-center">{m.mark}</span>
                      <span className="min-w-0 flex-1 truncate">{m.name}</span>
                      {m.note && <span className="shrink-0 text-xs text-muted">{m.note}</span>}
                      {selected && <Check size={14} aria-hidden="true" className="shrink-0" />}
                    </DropdownMenu.RadioItem>
                  );
                })}
              </DropdownMenu.RadioGroup>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>

      <div>
        <div className={sectionHead}>
          <label htmlFor="agent-builder-instructions" className={sectionTitle}>
            {labels.instructions}
          </label>
          <span className={cn(sectionMeta, over && "text-warning")} dir="ltr">
            {config.instructions.length.toLocaleString("en-US")} /{" "}
            {maxInstructions.toLocaleString("en-US")}
          </span>
        </div>
        <textarea
          id="agent-builder-instructions"
          value={config.instructions}
          maxLength={maxInstructions}
          onChange={e => props.onChange({ ...config, instructions: e.target.value })}
          className="h-[102px] w-full resize-none rounded-lg border border-border bg-background px-3.5 py-2.5 text-[13px] leading-5 text-foreground outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-accent/50 @max-[480px]:h-[142px] @max-[480px]:text-base"
        />
      </div>

      <div>
        <div className={sectionHead}>
          <span className={sectionTitle}>{labels.tools}</span>
          <span className={sectionMeta}>
            <bdi dir="ltr">{labels.toolsOn(onCount, tools.length)}</bdi>
          </span>
        </div>
        <ul className="grid grid-cols-2 gap-x-6 @max-[560px]:grid-cols-1">
          {tools.map(tool => {
            const checked = config.tools.includes(tool.id);
            return (
              <li
                key={tool.id}
                className="flex h-[46px] items-center gap-3 border-b border-border-subtle last:border-b-0 @max-[560px]:last:border-b-0 [&:nth-last-child(2)]:border-b-0 @max-[560px]:[&:nth-last-child(2)]:border-b"
              >
                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                  <span className="flex w-4 shrink-0 items-center justify-center">{tool.mark}</span>
                  <span className="min-w-0">
                    <span
                      className={cn(
                        "block truncate text-[13px] leading-[18px] font-medium",
                        checked ? "text-foreground" : "text-secondary",
                      )}
                    >
                      {tool.name}
                    </span>
                    <span className="block truncate text-xs leading-4 text-muted">
                      {tool.description}
                    </span>
                  </span>
                </label>
                <ToolSwitch
                  checked={checked}
                  label={tool.name}
                  onChange={next =>
                    props.onChange({
                      ...config,
                      tools: next
                        ? [...config.tools, tool.id]
                        : config.tools.filter(id => id !== tool.id),
                    })
                  }
                />
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <div className={sectionHead}>
          <span className={sectionTitle}>{labels.knowledge}</span>
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className="flex h-8 cursor-pointer items-center gap-1.5 rounded-[13px] px-3 text-[13px] leading-5 font-medium text-secondary outline-none transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <Plus size={14} aria-hidden="true" />
            {labels.addFile}
          </button>
          <input
            ref={fileInput}
            type="file"
            multiple
            accept={accept}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={e => {
              const files = [...(e.target.files ?? [])];
              e.target.value = "";
              if (files.length) props.onAddFiles(files);
            }}
          />
        </div>
        <ul>
          <AnimatePresence initial={false}>
            {config.files.map(file => (
              <FileRow
                key={file.id}
                file={file}
                labels={labels}
                onRemove={() => props.onRemoveFile(file.id)}
                onRetry={() => props.onRetryFile(file.id)}
              />
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  );
}
