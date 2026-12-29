import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CategoryChips, GalleryHeader } from "./header";
import { AgentCard, type CardState } from "./card";
import { defaultAgents, defaultWorkspaces } from "./sample-data";
import {
  defaultLabels, joinNames, type AgentGalleryLabels, type AgentTemplate, type AgentWorkspace,
} from "./types";

export type { AgentApp, AgentGalleryLabels, AgentPreviewStep, AgentTemplate, AgentWorkspace } from "./types";
export { defaultAgents, defaultWorkspaces };

export interface AgentGalleryProps {
  agents?: AgentTemplate[];
  categories?: string[];
  category?: string;
  defaultCategory?: string;
  onCategoryChange?: (category: string) => void;
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  workspaces?: AgentWorkspace[];
  installed?: string[];
  defaultInstalled?: string[];
  onInstalledChange?: (installed: string[]) => void;
  onInstall?: (agent: AgentTemplate, workspace: AgentWorkspace, signal: AbortSignal) => Promise<void>;
  onPreview?: (agent: AgentTemplate) => void;
  onOpen?: (agent: AgentTemplate) => void;
  title?: string;
  description?: string;
  labels?: Partial<AgentGalleryLabels>;
  className?: string;
}

const DEFAULT_CATEGORIES = ["Sales", "Support", "Engineering", "Marketing", "Ops"];

export function AgentGallery(props: AgentGalleryProps) {
  const labels = { ...defaultLabels, ...props.labels };
  const agents = props.agents ?? defaultAgents;
  const categories = props.categories ?? DEFAULT_CATEGORIES;
  const workspaces = props.workspaces ?? defaultWorkspaces;
  const reduced = useReducedMotion();

  const [innerCategory, setInnerCategory] = useState<string | undefined>(props.defaultCategory ?? categories[0]);
  const category = props.category ?? innerCategory ?? categories[0] ?? "";
  const [innerQuery, setInnerQuery] = useState(props.defaultQuery ?? "");
  const query = props.query ?? innerQuery;
  const [innerInstalled, setInnerInstalled] = useState<string[]>(props.defaultInstalled ?? []);
  const installed = props.installed ?? innerInstalled;

  const [states, setStates] = useState<Record<string, CardState>>({});
  const [announcement, setAnnouncement] = useState("");
  const controllers = useRef(new Map<string, AbortController>());
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>[]>());

  const setCategory = (c: string) => { setInnerCategory(c); props.onCategoryChange?.(c); };
  const setQuery = (q: string) => { setInnerQuery(q); props.onQueryChange?.(q); };

  const matches = useCallback((a: AgentTemplate, q: string) => {
    const needle = q.trim().toLowerCase();
    if (!needle) return true;
    return [a.name, a.job, a.model.name, ...a.apps.map((x) => x.name)]
      .some((s) => s.toLowerCase().includes(needle));
  }, []);

  const visible = useMemo(
    () => agents.filter((a) => a.category === category && matches(a, query)),
    [agents, category, query, matches],
  );
  const otherMatch = useMemo(
    () => (query.trim()
      ? categories.find((c) => c !== category && agents.some((a) => a.category === c && matches(a, query)))
      : undefined),
    [agents, categories, category, query, matches],
  );

  useEffect(() => {
    setAnnouncement(
      visible.length === 0 && query.trim()
        ? labels.noMatchCount(category, query.trim())
        : labels.agentsCount(visible.length, category),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible.length, category]);

  const patch = (id: string, p: Partial<CardState>) =>
    setStates((s) => ({
      ...s,
      [id]: { step: "summary", workspaceId: workspaces[0]?.id ?? "", connected: 0, ...s[id], ...p },
    }));

  const clearTimers = (id: string) => {
    timers.current.get(id)?.forEach(clearTimeout);
    timers.current.delete(id);
  };
  const later = (id: string, fn: () => void, ms: number) => {
    const t = setTimeout(fn, reduced ? Math.min(ms, 30) : ms);
    timers.current.set(id, [...(timers.current.get(id) ?? []), t]);
  };

  const cancelInstall = (agent: AgentTemplate) => {
    controllers.current.get(agent.id)?.abort();
    controllers.current.delete(agent.id);
    clearTimers(agent.id);
    patch(agent.id, { step: "summary", connected: 0, error: undefined });
  };

  useEffect(() => () => {
    controllers.current.forEach((c) => c.abort());
    timers.current.forEach((ts) => ts.forEach(clearTimeout));
  }, []);

  const runInstall = async (agent: AgentTemplate, workspace: AgentWorkspace) => {
    const controller = new AbortController();
    controllers.current.set(agent.id, controller);
    patch(agent.id, { step: "connecting", connected: 0, error: undefined });
    setAnnouncement(labels.connectingApps(joinNames(agent.apps.map((a) => a.name))));
    agent.apps.forEach((_, i) => later(agent.id, () => patch(agent.id, { connected: i + 1 }), 340 * (i + 1)));
    try {
      if (props.onInstall) {
        await props.onInstall(agent, workspace, controller.signal);
      } else {
        await new Promise<void>((resolve, reject) => {
          const t = setTimeout(resolve, reduced ? 60 : 1200);
          controller.signal.addEventListener("abort", () => {
            clearTimeout(t);
            reject(new DOMException("Aborted", "AbortError"));
          });
        });
      }
      if (controller.signal.aborted) return;
      clearTimers(agent.id);
      patch(agent.id, { step: "installed", connected: agent.apps.length });
      const next = [...new Set([...installed, agent.id])];
      setInnerInstalled(next);
      props.onInstalledChange?.(next);
      setAnnouncement(labels.installedIn(agent.name, workspace.name, !props.onInstall));
    } catch (err) {
      if (controller.signal.aborted) return;
      clearTimers(agent.id);
      const message = err instanceof Error ? err.message : "";
      patch(agent.id, { step: "error", error: message || undefined });
      setAnnouncement(labels.installFailed(agent.name, message));
    } finally {
      controllers.current.delete(agent.id);
    }
  };

  return (
    <div className="@container w-full">
    <section
      aria-label={props.title ?? "Agent templates"}
      className={`flex w-full flex-col gap-4 rounded-3xl border border-border-subtle bg-surface p-3.5 text-foreground @max-[560px]:rounded-none @max-[560px]:border-0 @max-[560px]:bg-transparent ${props.className ?? ""}`}
    >
      <GalleryHeader
        title={props.title ?? "Agent templates"}
        description={props.description}
        query={query}
        labels={labels}
        onQuery={setQuery}
      />

      <CategoryChips
        categories={categories}
        category={category}
        title={props.title ?? "Agent templates"}
        onSelect={setCategory}
      />

      {visible.length === 0 ? (
        <div className="flex h-[176px] flex-col items-center justify-center gap-1 text-center">
          <p dir="auto" className="text-[13px] leading-5 font-medium">
            {labels.noMatch(category, query.trim())}
          </p>
          <p dir="auto" className="text-[13px] leading-[18px] text-secondary">{labels.noMatchHint}</p>
          <div className="mt-3 flex gap-2">
            {otherMatch ? (
              <button
                type="button"
                onClick={() => setCategory(otherMatch)}
                className="h-8 cursor-pointer rounded-[13px] border border-border bg-surface px-3 text-[13px] font-medium hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent"
              >
                {labels.showIn(otherMatch)}
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setQuery("")}
              className="h-8 cursor-pointer rounded-[13px] border border-border bg-surface px-3 text-[13px] font-medium hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent"
            >
              {labels.clearSearch}
            </button>
          </div>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 @min-[600px]:grid-cols-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((agent) => {
              const state: CardState = states[agent.id] ?? {
                step: "summary", workspaceId: workspaces[0]?.id ?? "", connected: 0,
              };
              const workspace = workspaces.find((w) => w.id === state.workspaceId) ?? workspaces[0];
              return (
                <motion.li
                  key={agent.id}
                  layout={!reduced}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.09 } }}
                  transition={reduced ? { duration: 0.12 } : { type: "spring", visualDuration: 0.3, bounce: 0 }}
                >
                  <AgentCard
                    agent={agent}
                    state={state}
                    isInstalled={installed.includes(agent.id)}
                    workspaces={workspaces}
                    labels={labels}
                    onPreview={() => { patch(agent.id, { step: "preview" }); props.onPreview?.(agent); }}
                    onInstallStart={() =>
                      patch(agent.id, { step: workspaces.length > 1 ? "workspace" : "grant" })}
                    onBack={() =>
                      patch(agent.id, {
                        step: state.step === "grant" && workspaces.length > 1 ? "workspace" : "summary",
                      })}
                    onCancel={() => cancelInstall(agent)}
                    onSelectWorkspace={(id) => patch(agent.id, { workspaceId: id })}
                    onContinue={() => patch(agent.id, { step: "grant" })}
                    onAllow={() => workspace && void runInstall(agent, workspace)}
                    onDone={() => patch(agent.id, { step: "summary" })}
                    onOpen={() => props.onOpen?.(agent)}
                  />
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
      <p role="status" className="sr-only">{announcement}</p>
    </section>
    </div>
  );
}

export default AgentGallery;
