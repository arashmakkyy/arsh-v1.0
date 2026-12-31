import { ChevronDown, Eye, KeyRound, PenLine, Trash2 } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { BrandMark } from "./marks";
import { motionTokens, pickTransition } from "./motion";
import { PermissionControl, SecondaryButton, StatusPill, ToolSwitch } from "./parts";
import type { McpPermission, McpServer } from "./types";
import { formatTokens, serverTokens, serverToolsOn } from "./types";

interface RowProps {
  server: McpServer;
  open: boolean;
  onToggleOpen: () => void;
  onHover: (id: string | null) => void;
  onToggleTool: (toolId: string, enabled: boolean) => void;
  onPermission: (p: McpPermission) => void;
  onAction: () => void;
  onRemove: () => void;
  registerHead: (el: HTMLButtonElement | null) => void;
}

export function ServerRow(p: RowProps) {
  const s = p.server;
  const reduced = useReducedMotion();
  const on = serverToolsOn(s);
  const tokens = serverTokens(s);
  const statusLabel =
    s.status === "connected" ? "Connected"
    : s.status === "needs-auth" ? "Needs sign in"
    : s.status === "error" ? "Error" : "Connecting";
  const aria =
    s.status === "connected"
      ? `${s.name}, ${statusLabel}, ${s.transport === "remote" ? "Remote" : "Local"}, ${on} of ${s.tools.length} tools on, ${formatTokens(tokens)} tokens`
      : `${s.name}, ${statusLabel}, ${s.transport === "remote" ? "Remote" : "Local"}`;

  return (
    <li className="relative">
      <div
        className="relative"
        onMouseEnter={() => p.onHover(s.id)}
        onMouseLeave={() => p.onHover(null)}
      >
        <button
          type="button" ref={p.registerHead} aria-label={aria}
          aria-expanded={p.open} aria-controls={`mcp-panel-${s.id}`}
          onClick={p.onToggleOpen}
          onFocus={() => p.onHover(s.id)}
          className={cn(
            "flex h-[66.8px] w-full cursor-pointer items-center gap-3 rounded-[14px] px-5 py-[11px] text-start outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent @max-[520px]:gap-2 @max-[520px]:px-3",
            p.open && "bg-surface-muted/60",
          )}
        >
          <BrandMark brand={s.brand} name={s.name} />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium">{s.name}</span>
            <span className="mt-0.5 flex h-6 items-center gap-1.5 text-[12px] leading-[17.4px] text-muted">
              <StatusPill status={s.status} />
              <span aria-hidden="true" className="@max-[520px]:hidden">·</span>
              <span className="@max-[520px]:hidden">
                {s.transport === "remote" ? "Remote" : "Local"}
              </span>
            </span>
          </span>
          {s.status === "connected" && (
            <span className="flex shrink-0 items-center gap-4" aria-hidden="true">
              <span className="text-muted @max-[400px]:hidden">
                <bdi dir="ltr">
                  {on} of {s.tools.length}
                  <span className="@max-[520px]:hidden"> tools</span>
                </bdi>
              </span>
              <span className="min-w-[38px] text-end font-medium tabular-nums">
                <bdi dir="ltr">{formatTokens(tokens)}</bdi>
              </span>
            </span>
          )}
          {(s.status === "needs-auth" || s.status === "error") && (
            <span aria-hidden="true" className="shrink-0 @max-[520px]:w-[70px] @min-[521px]:w-[92px]" />
          )}
          <ChevronDown
            size={16} strokeWidth={1.5} aria-hidden="true"
            className={cn("shrink-0 text-muted transition-transform duration-200",
              p.open && "rotate-180 text-foreground")}
          />
        </button>
        {(s.status === "needs-auth" || s.status === "error") && (
          <span className="absolute top-1/2 end-[49px] -translate-y-1/2 @max-[520px]:end-[41px]">
            <SecondaryButton
              aria-label={s.status === "needs-auth"
                ? `Sign in: ${s.name}` : `Retry: ${s.name}`}
              onClick={p.onAction}
            >
              {s.status === "needs-auth" && (
                <KeyRound size={14} strokeWidth={1.5} className="@max-[520px]:hidden" />
              )}
              {s.status === "needs-auth" ? "Sign in" : "Retry"}
            </SecondaryButton>
          </span>
        )}
      </div>
      <AnimatePresence initial={false}>
        {p.open && (
          <motion.div
            id={`mcp-panel-${s.id}`} role="region"
            aria-label={`${s.name} settings`}
            initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduced ? { opacity: 1 } : { height: "auto", opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
            className="overflow-hidden"
          >
            <div className="ps-[52px] pe-5 pb-3.5 @max-[520px]:ps-3 @max-[520px]:pe-3">
              {s.status === "connected" ? (
                <ul aria-label={`${s.name} tools`}>
                  {s.tools.map((tool) => {
                    const Icon = tool.access === "read" ? Eye : PenLine;
                    return (
                      <li key={tool.id}
                        className="flex h-11 items-center gap-3 border-b border-border-subtle">
                        <label
                          onClick={() => p.onToggleTool(tool.id, !tool.enabled)}
                          className={cn(
                            "min-w-0 flex-1 cursor-pointer truncate font-mono text-[12px] leading-[17.4px]",
                            !tool.enabled && "text-muted",
                          )}
                          dir="ltr"
                        >
                          {tool.name}
                        </label>
                        <span className={cn(
                          "flex w-[58px] shrink-0 items-center gap-[5px] text-[12px] leading-[17.4px] @max-[400px]:w-auto",
                          tool.access === "read" ? "text-muted" : "text-secondary",
                        )}>
                          <Icon size={14} strokeWidth={1.5}
                            className={tool.access === "write"
                              ? "text-[var(--tone-amber)]" : undefined} />
                          <span className="@max-[400px]:sr-only">
                            {tool.access === "read" ? "Read" : "Write"}
                          </span>
                        </span>
                        <span className="w-10 shrink-0 text-end text-[12px] leading-[17.4px] text-muted tabular-nums">
                          {tool.tokens}
                        </span>
                        <span className="contents">
                          <ToolSwitch
                            checked={tool.enabled}
                            label={`${tool.name}, ${tool.access} tool, ${tool.tokens} tokens`}
                            onChange={(next) => p.onToggleTool(tool.id, next)}
                          />
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="border-b border-border-subtle py-3.5 text-secondary">
                  {s.status === "needs-auth"
                    ? <>Signed out. Sign in to {s.name} again to load its {s.tools.length} tools.</>
                    : <>Could not load tools. {s.error}</>}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border-subtle pt-3 pb-3">
                <span className="flex-1 text-secondary">Before a tool runs</span>
                <PermissionControl
                  value={s.permission ?? "ask"}
                  label={`Before a tool runs on ${s.name}`}
                  onChange={p.onPermission}
                />
              </div>
              <div className="flex items-center gap-3 pt-2.5">
                <code className="min-w-0 flex-1 truncate font-mono text-[12px] leading-[17.4px] text-muted" dir="ltr">
                  {s.endpoint}
                </code>
                <button
                  type="button" aria-label={`Remove ${s.name}`}
                  onClick={p.onRemove}
                  className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[13px] px-2.5 font-medium text-secondary outline-none transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <Trash2 size={14} strokeWidth={1.5} /> Remove
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
