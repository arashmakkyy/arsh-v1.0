import { CircleCheck, Info, Plus, RefreshCw, Search, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CompareView } from "./compare";
import { motionTokens, pickTransition } from "./motion";
import { AddPanel } from "./panels";
import { ACCENT_TEXT, FOCUS, GhostButton, PrimaryButton, Segmented } from "./parts";
import { VariableRow } from "./row";
import { ENVIRONMENTS, SAMPLE_DOTENV, VARIABLES } from "./sample-data";
import { useEnvVariables } from "./state";
import { DEFAULT_LABELS, type EnvVariablesProps } from "./types";

export function EnvVariables({
  variables = VARIABLES,
  project = "northwind-storefront",
  sampleDotenv = SAMPLE_DOTENV,
  title = "Environment variables",
  labels: labelOverrides,
  onChange,
  onRedeploy,
  className = "",
}: EnvVariablesProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const reduced = useReducedMotion();
  const {
    rows, search, setSearch, view, setView, panel, setPanel, notes, changedIds,
    changeCount, glowIds, deployState, announcement, visible, keyCount, countFor,
    toggleEnv, saveValue, removeRow, addVariable, importLines, copyTo, redeploy,
    envListText,
  } = useEnvVariables(variables, onChange, onRedeploy);

  return (
    <section
      className={`@container w-full text-[13px] leading-[18.85px] tracking-[-0.005em] text-foreground ${className}`}
    >
      <header className="flex flex-wrap items-start gap-x-6 gap-y-4 px-4 pt-5 pb-4 @min-[760px]:px-6">
        <div className="min-w-0">
          <h2 className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.005em]">
            {title}
          </h2>
          <p className="mt-1 flex flex-col items-start text-xs leading-[17.4px] text-secondary @min-[560px]:flex-row @min-[560px]:items-center @min-[560px]:gap-x-2">
            <bdi dir="ltr" className="font-mono text-foreground">{project}</bdi>
            <span aria-hidden="true" className="hidden size-[3px] rounded-full bg-border-strong @min-[560px]:block" />
            <bdi dir="ltr">
              {keyCount} {labels.keysAcross}
            </bdi>
          </p>
        </div>
        <div className="flex w-full gap-2 @min-[560px]:ms-auto @min-[560px]:w-auto">
          <GhostButton onClick={() => setPanel(panel === "paste" ? null : "paste")}>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-4"
            >
              <path d="M4 12L4 14.5442C4 17.7892 4 19.4117 4.88607 20.5107C5.06508 20.7327 5.26731 20.9349 5.48933 21.1139C6.58831 22 8.21082 22 11.4558 22C12.1614 22 12.5141 22 12.8372 21.886C12.9044 21.8623 12.9702 21.835 13.0345 21.8043C13.3436 21.6564 13.593 21.407 14.0919 20.9081L18.8284 16.1716C19.4065 15.5935 19.6955 15.3045 19.8478 14.9369C20 14.5694 20 14.1606 20 13.3431V10C20 6.22876 20 4.34315 18.8284 3.17157C17.6569 2 15.7712 2 12 2M13 21.5V21C13 18.1716 13 16.7574 13.8787 15.8787C14.7574 15 16.1716 15 19 15H19.5" />
              <path d="M10 5C9.41016 4.39316 7.84027 2 7 2C6.15973 2 4.58984 4.39316 4 5M7 3L7 10" />
            </svg>
            {labels.importEnv}
          </GhostButton>
          <PrimaryButton onClick={() => setPanel(panel === "one" ? null : "one")}>
            <Plus aria-hidden="true" className="size-4" />
            {labels.addVariable}
          </PrimaryButton>
        </div>
      </header>

      <AnimatePresence initial={false}>
        {panel && (
          <motion.div
            key="panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
            className="overflow-hidden"
          >
            <AddPanel
              mode={panel}
              setMode={setPanel}
              rows={rows}
              sampleDotenv={sampleDotenv}
              labels={labels}
              onCancel={() => setPanel(null)}
              onAdd={addVariable}
              onImport={importLines}
            />
          </motion.div>
        )}
        {(changeCount > 0 || deployState === "done") && (
          <motion.div
            key="banner"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
            className="overflow-hidden"
          >
            <div className="mx-4 mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-[color-mix(in_oklab,var(--accent)_25%,transparent)] bg-[color-mix(in_oklab,var(--accent)_6%,var(--surface))] px-4 py-3 @min-[760px]:mx-6">
              {deployState === "done" ? (
                <CircleCheck aria-hidden="true" className={`size-4 shrink-0 ${ACCENT_TEXT}`} />
              ) : (
                <Info aria-hidden="true" className={`size-4 shrink-0 ${ACCENT_TEXT}`} />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-[13px] leading-[18.85px] font-medium">
                  {deployState === "done"
                    ? `Redeployed ${envListText || "environments"}`
                    : deployState === "failed"
                      ? "Redeploy failed"
                      : `Redeploy to apply ${changeCount} change${changeCount === 1 ? "" : "s"}`}
                </p>
                <p className="text-xs leading-[17.4px] text-secondary">
                  {deployState === "done"
                    ? "New deployments picked up the changes. This demo only simulates the deploy."
                    : deployState === "failed"
                      ? "Your changes are still queued. Try again."
                      : `${envListText} keeps the old values until the next deployment.`}
                </p>
              </div>
              {deployState !== "done" && (
                <GhostButton onClick={redeploy}>
                  <RefreshCw
                    aria-hidden="true"
                    className={`size-4 ${deployState === "pending" ? "animate-spin" : ""}`}
                  />
                  {deployState === "pending" ? labels.redeploying : labels.redeploy}
                </GhostButton>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-wrap items-center gap-3 px-4 pb-4 @min-[760px]:px-6">
        <div className="relative w-full @min-[560px]:w-[360px]">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            aria-label={labels.searchVariables}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={labels.searchPlaceholder}
            className="h-[38px] w-full rounded-[14px] border border-border bg-surface ps-9 pe-9 text-[13px] leading-[18.85px] text-foreground outline-none placeholder:text-muted focus:border-accent [&::-webkit-search-cancel-button]:hidden"
          />
          {search && (
            <button
              type="button"
              aria-label={labels.clearSearch}
              onClick={() => setSearch("")}
              className={`absolute end-1 top-1/2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[13px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground ${FOCUS}`}
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          )}
        </div>
        <div className="w-full [&>div]:w-full @min-[560px]:ms-auto @min-[560px]:w-auto @min-[560px]:[&>div]:w-fit">
          <Segmented
            label={labels.variables}
            value={view}
            onChange={setView}
            options={[
              { id: "variables", name: labels.variables },
              { id: "compare", name: labels.compare },
            ]}
          />
        </div>
      </div>

      {view === "variables" ? (
        <div className="border-t border-border">
          <div className="hidden grid-cols-[minmax(0,383px)_minmax(0,1fr)_92px_92px_92px_52px] items-end gap-x-3 px-6 pt-3 pb-2.5 text-xs leading-[17.4px] text-secondary @min-[760px]:grid">
            <span>{labels.key}</span>
            <span>{labels.value}</span>
            {ENVIRONMENTS.map((env) => (
              <span key={env.id} className="text-center">
                <span className="block">{env.name}</span>
                <bdi dir="ltr" className="block text-muted">
                  {countFor(env.id)} {labels.set}
                </bdi>
              </span>
            ))}
            <span aria-hidden="true" />
          </div>
          <ul>
            {visible.map((row) => (
              <VariableRow
                key={row.id}
                row={row}
                labels={labels}
                changed={changedIds.has(row.id)}
                glow={glowIds.has(row.id)}
                note={notes[row.id]}
                handlers={{ onToggleEnv: toggleEnv, onSaveValue: saveValue, onRemove: removeRow }}
              />
            ))}
          </ul>
          {visible.length === 0 && (
            <p className="border-t border-border-subtle px-6 py-10 text-center text-[13px] text-muted">
              No variables match “{search}”.
            </p>
          )}
        </div>
      ) : (
        <CompareView rows={rows} labels={labels} onCopyTo={copyTo} />
      )}

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </section>
  );
}
