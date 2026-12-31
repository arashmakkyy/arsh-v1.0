import {
  ArrowLeftRight, Check, Eye, Info, PenLine,
} from "lucide-react";
import { cn } from "./cn";
import { AccountOrb, BrandMark } from "./marks";
import { GhostButton, PrimaryButton } from "./parts";
import type { SheetProps, SheetStep } from "./sheet";
import type { McpTool } from "./types";

export function AuthorizeStep(p: SheetProps & { step: Extract<SheetStep, { kind: "authorize" }> }) {
  const { entry } = p.step;
  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="mx-auto flex w-[400px] max-w-full flex-col items-center gap-3.5 px-4 py-1">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-border-strong px-2.5 py-1 text-[12px] leading-4 text-secondary">
            <Info size={12} strokeWidth={1.5} /> Simulated sign in
          </span>
          <div className="flex items-center gap-3" aria-hidden="true">
            <BrandMark brand={entry.brand} name={entry.name} size={28} />
            <span className="h-px w-8 border-t border-dashed border-border-strong" />
            <ArrowLeftRight size={14} strokeWidth={1.5} className="text-muted" />
            <span className="h-px w-8 border-t border-dashed border-border-strong" />
            <svg width={24} height={24} viewBox="0 0 24 24" aria-hidden="true" className="text-foreground">
              <path d="M12 3v13.5L4.5 20Z" fill="currentColor" opacity=".5" />
              <path d="M13.5 5.5 20 20h-6.5Z" fill="currentColor" />
            </svg>
          </div>
          <p className="w-[300px] max-w-full text-center text-balance text-[14px] leading-[20.3px] font-medium">
            {p.clientName} wants to use your {entry.name} account
          </p>
          <div className="flex h-[34px] items-center gap-2 rounded-full border border-border py-1 ps-1 pe-3">
            {p.account.avatar ? (
              <img src={p.account.avatar} alt="" className="size-6 rounded-full" />
            ) : (
              <AccountOrb size={24} />
            )}
            <span className="font-medium">{p.account.name}</span>
            <span className="text-muted" dir="ltr">{p.account.email}</span>
          </div>
          <div className="w-full border-t border-border-subtle pt-3.5">
            <p className="text-[12px] leading-[17.4px] text-muted">
              This lets the agent
            </p>
            <ul className="mt-2 space-y-2">
              {(entry.scopes ?? []).map((s) => (
                <li key={s} className="flex items-center gap-2">
                  <Check size={14} strokeWidth={1.8}
                    className="shrink-0 text-[var(--tone-green)]" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 border-t border-border-subtle px-4 py-3">
        <p className="min-w-0 flex-1 truncate text-[12px] leading-[17.4px] text-muted">
          No {entry.name} account is contacted.
        </p>
        <GhostButton onClick={p.onBack} className="h-[38px]">Cancel</GhostButton>
        <PrimaryButton onClick={p.onAuthorize} autoFocus>Authorize</PrimaryButton>
      </div>
    </div>
  );
}

export function DiscoverStep(p: SheetProps & { step: Extract<SheetStep, { kind: "discover" }> }) {
  const { entry, revealed, done, error } = p.step;
  const shown = entry.tools.slice(0, revealed);
  const on = shown.filter((t) => t.enabled);
  const tokens = on.reduce((a, t) => a + t.tokens, 0);
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-4 pt-3.5">
        <BrandMark brand={entry.brand} name={entry.name} size={24} />
        <div className="min-w-0">
          <h4 className="text-[14px] leading-[15.4px] font-medium tracking-[-0.07px]">
            {error ? "Could not connect" : done
              ? `Found ${entry.tools.length} tools` : "Discovering tools"}
          </h4>
          <p className="truncate font-mono text-[12px] leading-[17.4px] text-muted" dir="ltr">
            {entry.endpoint}
          </p>
        </div>
      </div>
      <div className="mt-2 min-h-0 flex-1 overflow-y-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {error ? (
          <p className="py-4 text-secondary">{error}</p>
        ) : (
          <ul aria-label={`${entry.name} tools`}>
            {shown.map((tool) => (
              <ToolLine key={tool.id} tool={tool} />
            ))}
            {!done && (
              <li aria-hidden="true" className="flex h-11 items-center gap-3">
                <span className="h-3.5 w-44 animate-pulse rounded-full bg-[color-mix(in_oklab,var(--foreground)_10%,var(--surface))]" />
                <span className="ms-auto h-6 w-[42px] animate-pulse rounded-full bg-[color-mix(in_oklab,var(--foreground)_10%,var(--surface))]" />
              </li>
            )}
          </ul>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2 border-t border-border-subtle px-4 py-3">
        <p className="min-w-0 flex-1 text-[12px] leading-[17.4px] text-muted">
          <bdi dir="ltr">
            <span className="font-medium text-foreground">{on.length}</span>
            {" on · "}
            <span className="font-medium text-foreground">{tokens}</span>
            {" tokens"}
          </bdi>
        </p>
        {error ? (
          <PrimaryButton onClick={p.onRetryDiscover}>Try again</PrimaryButton>
        ) : (
          <PrimaryButton onClick={p.onConfirmAdd} disabled={!done}>
            Add server
          </PrimaryButton>
        )}
      </div>
    </div>
  );
}

export function ToolLine({ tool }: { tool: McpTool }) {
  const Icon = tool.access === "read" ? Eye : PenLine;
  return (
    <li className="flex h-11 items-center gap-3 border-b border-border-subtle last:border-b-0">
      <span className={cn("min-w-0 flex-1 truncate font-mono text-[12px] leading-[17.4px]",
        !tool.enabled && "text-muted")} dir="ltr">
        {tool.name}
      </span>
      <span className={cn("flex w-[58px] shrink-0 items-center gap-[5px] text-[12px] leading-[17.4px]",
        tool.access === "read" ? "text-muted" : "text-secondary")}>
        <Icon size={14} strokeWidth={1.5}
          className={tool.access === "write" ? "text-[var(--tone-amber)]" : undefined} />
        <span className="@max-[400px]:sr-only">
          {tool.access === "read" ? "Read" : "Write"}
        </span>
      </span>
      <span className="w-10 shrink-0 text-end text-[12px] leading-[17.4px] text-muted tabular-nums">
        {tool.tokens}
      </span>
      <span aria-hidden="true"
        className={cn("flex h-6 w-[42px] shrink-0 items-center rounded-full p-[3px]",
          tool.enabled ? "bg-[var(--control-on)]" : "bg-[var(--control-track)]")}>
        <span className={cn("size-[18px] rounded-full bg-[var(--control-thumb-on)] shadow-[0_0_0_0.5px_oklch(0%_0_0/0.07),0_1px_2px_oklch(0%_0_0/0.14)]",
          tool.enabled && "ms-auto")} />
      </span>
    </li>
  );
}
