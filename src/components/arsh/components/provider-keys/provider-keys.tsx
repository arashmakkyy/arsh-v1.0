import { useId } from "react";
import { useReducedMotion } from "motion/react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { Lock, Plus } from "lucide-react";
import { ALL_PROVIDERS } from "./providers";
import { Row, secondaryButton } from "./row";
import { useProviderKeys } from "./use-provider-keys";
import type { ProviderKeysLabels, ProviderKeysProps } from "./types";

const DEFAULT_LABELS: Required<ProviderKeysLabels> = {
  addKey: "Add key",
  saveKey: "Save key",
  rotate: "Rotate",
  replace: "Replace",
  cancel: "Cancel",
  undo: "Undo",
  testing: "Testing",
  saved: "Saved",
  rotated: "Rotated",
  connected: "Connected",
  invalid: "Invalid",
  notSet: "Not set",
  useSampleKey: "Use sample key",
  formatOk: "Format looks right",
  testingConnection: "Testing connection",
  notUsedYet: "Not used yet",
  removedJustNow: "Removed just now",
  footer: "Keys are encrypted at rest and only shown in full when you reveal them.",
};

export function ProviderKeys(props: ProviderKeysProps) {
  const {
    providers = ALL_PROVIDERS,
    revealDuration = 5000,
    loading = false,
    title = "Provider keys",
    description,
    footer,
    className = "",
  } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const state = useProviderKeys(props);
  const titleId = useId();
  const reduced = useReducedMotion();
  const firstUnset = providers.find((provider) => !state.byProvider.has(provider));

  return (
    <Tooltip.Provider delayDuration={350}>
      <section
        aria-labelledby={titleId}
        className={`@container w-full rounded-3xl border border-border bg-surface tracking-[-0.01em] text-foreground max-[559px]:rounded-none max-[559px]:border-0 max-[559px]:bg-transparent ${className}`}
      >
        <header className="flex items-start justify-between gap-4 px-5 pt-[18px] pb-4">
          <div className="min-w-0 pt-px">
            <h3 id={titleId} className="text-sm leading-[15.4px] font-medium">
              {title}
            </h3>
            {description ? (
              <p className="mt-[2px] text-xs leading-[18px] text-secondary">{description}</p>
            ) : null}
          </div>
          <button
            type="button"
            disabled={!firstUnset || loading}
            aria-expanded={state.form?.mode === "add"}
            onClick={(event) => firstUnset && state.openForm(firstUnset, "add", event.currentTarget)}
            className={secondaryButton}
          >
            <Plus size={16} strokeWidth={1.5} aria-hidden />
            {labels.addKey}
          </button>
        </header>

        <ul aria-label="API keys by provider" className="border-t border-border-subtle max-[559px]:border-t-0">
          {providers.map((provider, index) => (
            <Row
              key={provider}
              provider={provider}
              first={index === 0}
              labels={labels}
              state={state}
              revealDuration={revealDuration}
              loading={loading}
              reduced={Boolean(reduced)}
            />
          ))}
        </ul>

        {footer !== null && (
          <footer className="flex items-center gap-1.5 border-t border-border-subtle px-5 py-3.5 text-xs leading-[18px] text-muted">
            <Lock size={12} strokeWidth={1.5} aria-hidden className="shrink-0" />
            <span>{footer ?? labels.footer}</span>
          </footer>
        )}

        <p role="status" aria-live="polite" className="sr-only">
          {state.announcement}
        </p>
      </section>
    </Tooltip.Provider>
  );
}

