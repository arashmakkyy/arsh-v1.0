import { useState } from "react";
import { GitBranch } from "lucide-react";
import { GitHubLogo } from "./brand-icons";
import { cn } from "./cn";
import { ChipMenu } from "./chip-menu";
import { ModelMark } from "./parts";
import type { AgentModel, AgentTasksLabels, Repository, StartRequest } from "./types";

export function Composer({
  repositories,
  models,
  labels,
  portalHost,
  onStart,
}: {
  repositories: Repository[];
  models: AgentModel[];
  labels: AgentTasksLabels;
  portalHost: HTMLElement | null;
  onStart: (request: StartRequest) => Promise<void>;
}) {
  const [prompt, setPrompt] = useState("");
  const [repoName, setRepoName] = useState(repositories[0]?.name ?? "");
  const repo = repositories.find(item => item.name === repoName) ?? repositories[0];
  const [branch, setBranch] = useState(repo?.defaultBranch ?? "main");
  const [modelId, setModelId] = useState(models[0]?.id ?? "");
  const model = models.find(item => item.id === modelId) ?? models[0];
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const ready = prompt.trim().length > 0 && !starting;

  const start = async () => {
    if (!ready || !repo || !model) return;
    setStarting(true);
    setError(null);
    try {
      await onStart({ prompt: prompt.trim(), repo: repo.name, branch, model: model.id });
      setPrompt("");
    } catch {
      setError(labels.startError);
    } finally {
      setStarting(false);
    }
  };

  return (
    <form
      className="rounded-2xl border border-border bg-surface"
      onSubmit={event => {
        event.preventDefault();
        void start();
      }}
    >
      <label className="sr-only" htmlFor="agent-tasks-prompt">
        {labels.placeholder}
      </label>
      <textarea
        id="agent-tasks-prompt"
        value={prompt}
        rows={2}
        placeholder={labels.placeholder}
        onChange={event => setPrompt(event.target.value)}
        onKeyDown={event => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            void start();
          }
        }}
        className="h-[54px] w-full resize-none bg-transparent px-4 pt-[13px] pb-0.5 text-[13px] leading-5 text-foreground outline-none placeholder:text-muted @max-[520px]:text-base"
      />
      <div className="flex flex-wrap items-center gap-2 px-2 pt-1.5 pb-2">
        <ChipMenu
          label={labels.repository}
          value={repo?.name ?? ""}
          portalHost={portalHost}
          mark={
            <span className="inline-flex shrink-0 text-secondary">
              <GitHubLogo size={14} />
            </span>
          }
          options={repositories.map(item => ({
            value: item.name,
            label: item.name,
            mark: (
              <span className="inline-flex shrink-0 text-secondary">
                <GitHubLogo size={14} />
              </span>
            ),
          }))}
          onChange={value => {
            setRepoName(value);
            const next = repositories.find(item => item.name === value);
            if (next) setBranch(next.defaultBranch);
          }}
        />
        <ChipMenu
          label={labels.branch}
          value={branch}
          portalHost={portalHost}
          mark={<GitBranch size={14} aria-hidden="true" className="shrink-0 text-muted" />}
          options={(repo?.branches ?? [branch]).map(item => ({
            value: item,
            label: item,
            mark: <GitBranch size={14} aria-hidden="true" className="shrink-0 text-muted" />,
          }))}
          onChange={setBranch}
        />
        <ChipMenu
          label={labels.model}
          value={model?.id ?? ""}
          portalHost={portalHost}
          mark={model ? <ModelMark provider={model.provider} size={14} /> : undefined}
          options={models.map(item => ({
            value: item.id,
            label: item.short,
            mark: <ModelMark provider={item.provider} size={14} />,
          }))}
          onChange={setModelId}
        />
        <span className="ms-auto flex items-center gap-2">
          <span aria-hidden="true" className="flex items-center gap-1 @max-[520px]:hidden">
            <kbd className="rounded-md border border-border bg-surface-muted px-1.5 py-0.5 font-sans text-[11px] leading-4 text-muted">
              Ctrl
            </kbd>
            <span className="sr-only">Control</span>
            <kbd className="rounded-md border border-border bg-surface-muted px-1.5 py-0.5 font-sans text-[11px] leading-4 text-muted">
              Enter
            </kbd>
          </span>
          <button
            type="submit"
            disabled={!ready}
            className={cn(
              "h-8 cursor-pointer rounded-[13px] px-3 text-[13px] leading-5 font-medium text-control-thumb outline-none",
              "bg-[light-dark(var(--accent),oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h))]",
              "focus-visible:ring-2 focus-visible:ring-accent/50",
              !ready && "cursor-default opacity-50",
            )}
          >
            {labels.start}
          </button>
        </span>
      </div>
      {error && (
        <p role="alert" className="px-4 pb-3 text-xs leading-4 text-danger">
          {error}
        </p>
      )}
    </form>
  );
}
