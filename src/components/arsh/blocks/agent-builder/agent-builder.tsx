import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { ConfigureView } from "./configure";
import { AgentOrb, Segmented, StatusPill, SwapText } from "./parts";
import { defaultModels, defaultTools } from "./sample-data";
import { TestView } from "./test-view";
import { DEFAULT_LABELS, type AgentBuilderMode, type AgentBuilderProps } from "./types";
import { useAgentBuilder } from "./use-agent-builder";

export function AgentBuilder(props: AgentBuilderProps) {
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const models = props.models ?? defaultModels;
  const tools = props.tools ?? defaultTools;
  const [announcement, setAnnouncement] = useState("");
  const state = useAgentBuilder(props, setAnnouncement);
  const { config } = state;
  const [innerMode, setInnerMode] = useState<AgentBuilderMode>(props.defaultMode ?? "configure");
  const mode = props.mode ?? innerMode;
  const setMode = (next: AgentBuilderMode) => {
    if (props.mode == null) setInnerMode(next);
    props.onModeChange?.(next);
  };
  const reduced = useReducedMotion();
  const nameBeforeEdit = useRef(config.name);
  const model = models.find(m => m.id === config.modelId) ?? models[0];
  const readyFiles = config.files.filter(f => (f.status ?? "ready") === "ready").length;
  const enabledTools = tools.filter(t => config.tools.includes(t.id)).length;

  // Keep the announcement region mounted with fresh text for screen readers.
  useEffect(() => {
    if (!announcement) return;
    const t = window.setTimeout(() => setAnnouncement(""), 6000);
    return () => window.clearTimeout(t);
  }, [announcement]);

  const status =
    state.publishState === "publishing"
      ? "publishing"
      : state.publishState === "failed"
        ? "failed"
        : state.unsaved
          ? "unsaved"
          : "published";

  return (
    <section
      ref={state.rootRef}
      aria-label={config.name}
      className={cn(
        "@container relative w-full max-w-[640px] font-sans text-foreground",
        props.className,
      )}
    >
      <div className="flex flex-col overflow-hidden rounded-[24px] border border-border bg-surface @max-[480px]:rounded-none @max-[480px]:border-0 @max-[480px]:bg-transparent">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border-subtle px-6 py-4 @max-[480px]:border-b-0 @max-[480px]:px-4">
        <AgentOrb tint={config.tint} size={24} />
        <div className="min-w-0 flex-1">
          <label htmlFor="agent-builder-name" className="sr-only">
            {labels.agentName}
          </label>
          <input
            id="agent-builder-name"
            value={config.name}
            size={Math.max(4, config.name.length)}
            onFocus={() => {
              nameBeforeEdit.current = config.name;
            }}
            onChange={e => state.setConfig({ ...config, name: e.target.value })}
            onKeyDown={e => {
              if (e.key === "Enter") e.currentTarget.blur();
              if (e.key === "Escape") {
                state.setConfig({ ...config, name: nameBeforeEdit.current });
                e.currentTarget.blur();
              }
            }}
            className="-ms-2 max-w-full rounded-lg bg-transparent px-2 py-0.5 text-[13px] leading-[22px] font-medium text-foreground outline-none transition-colors hover:bg-surface-muted focus-visible:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/50 @max-[480px]:text-base"
          />
          <p className="truncate text-xs leading-4 text-muted @max-[480px]:hidden">
            <bdi dir="ltr">
              {props.workspace ?? "Lumen support"} ·{" "}
              <SwapText text={`v${state.version}`} />
            </bdi>
          </p>
        </div>
        <Segmented mode={mode} onChange={setMode} labels={labels} />
      </header>

      <div className="relative">
        <motion.div
          animate={{ opacity: mode === "configure" ? 1 : 0, visibility: mode === "configure" ? "visible" : "hidden" }}
          transition={{ duration: reduced ? 0 : mode === "configure" ? 0.16 : 0.1 }}
          inert={mode !== "configure"}
          aria-hidden={mode !== "configure"}
          className={mode !== "configure" ? "pointer-events-none" : undefined}
        >
          <ConfigureView
            config={config}
            models={models}
            tools={tools}
            labels={labels}
            maxInstructions={props.maxInstructions ?? 2000}
            accept={props.accept ?? ".pdf,.md,.txt,.csv,.docx,.html"}
            onChange={state.setConfig}
            onAddFiles={state.addFiles}
            onRemoveFile={state.removeFile}
            onRetryFile={state.retryFile}
          />
        </motion.div>
        <motion.div
          animate={{ opacity: mode === "test" ? 1 : 0, visibility: mode === "test" ? "visible" : "hidden" }}
          transition={{ duration: reduced ? 0 : mode === "test" ? 0.16 : 0.1 }}
          inert={mode !== "test"}
          aria-hidden={mode !== "test"}
          className={cn(
            "absolute inset-0",
            mode !== "test" && "pointer-events-none",
          )}
        >
          <TestView
            agentName={config.name}
            tint={config.tint}
            model={model}
            tools={tools}
            toolCount={enabledTools}
            fileCount={readyFiles}
            labels={labels}
            messages={state.messages}
            busy={state.busy}
            onSend={state.send}
            onStop={state.stopReply}
            onReset={state.resetChat}
          />
        </motion.div>
      </div>

      <footer className="flex items-center justify-between gap-3 border-t border-border-subtle px-6 py-3 @max-[480px]:border-t-0 @max-[480px]:px-4">
        <StatusPill state={status} labels={labels} />
        <button
          type="button"
          onClick={state.publish}
          disabled={status === "published" || status === "publishing"}
          className={cn(
            "h-8 shrink-0 rounded-[13px] px-3.5 text-[13px] leading-5 font-medium text-white outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-accent/50",
            "bg-[oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h)]",
            status === "published" || status === "publishing"
              ? "cursor-default opacity-45"
              : "cursor-pointer hover:opacity-90",
          )}
        >
          {labels.publish}
        </button>
      </footer>

      </div>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </section>
  );
}

export default AgentBuilder;
