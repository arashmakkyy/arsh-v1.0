import { AnimatePresence, motion } from "motion/react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { Check, Copy, Eye, EyeOff, Plus, RotateCw, Trash2 } from "lucide-react";
import { PROVIDERS, relativeTime } from "./providers";
import { CountdownRing, Crossfade, IconAction, MaskedKey, ProviderLogo, StatusPill } from "./parts";
import { KeyForm } from "./key-form";
import type { useProviderKeys } from "./use-provider-keys";
import type { ProviderId, ProviderKeysLabels } from "./types";

export const secondaryButton =
  "inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-[13px] border border-border-subtle bg-surface px-3 text-[13px] font-medium text-foreground transition-colors outline-none hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 @[560px]:h-8";

type State = ReturnType<typeof useProviderKeys>;

export function Row(props: {
  provider: ProviderId;
  first: boolean;
  labels: Required<ProviderKeysLabels>;
  state: State;
  revealDuration: number;
  loading: boolean;
  reduced: boolean;
}) {
  const { provider, first, labels, state, revealDuration, loading, reduced } = props;
  const meta = PROVIDERS[provider];
  const entry = state.byProvider.get(provider);
  const isTesting = state.testing === provider;
  const isRevealed = state.revealed === provider && Boolean(entry?.value);
  const isUndo = state.undo?.provider === provider;
  const formOpen = state.form?.provider === provider;

  const pillState = isTesting ? "testing" : entry ? entry.status : "unset";
  const pillLabel = isTesting ? labels.testing
    : entry?.status === "connected" ? labels.connected
    : entry?.status === "invalid" ? labels.invalid : labels.notSet;

  const metaText = isUndo
    ? labels.removedJustNow
    : !entry
      ? ""
      : entry.status === "invalid"
        ? `Rejected ${entry.checkedAt ? relativeTime(entry.checkedAt, state.now) : "just now"}`
        : entry.lastUsedAt
          ? `Used ${relativeTime(entry.lastUsedAt, state.now)}`
          : labels.notUsedYet;

  const statusButton = entry && (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <button
          type="button"
          disabled={isTesting}
          aria-label={
            entry.status === "invalid"
              ? `${meta.name}: ${labels.invalid}. ${entry.error ?? ""} Test again`
              : `${meta.name}: ${labels.connected}. Test connection`
          }
          onClick={() => void state.retest(provider)}
          className="-my-px cursor-pointer rounded-full outline-none focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-default"
        >
          <StatusPill state={pillState} label={pillLabel} />
        </button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          sideOffset={6}
          className="z-50 rounded-lg bg-foreground px-2 py-1 text-xs font-medium text-background shadow-floating"
        >
          {entry.status === "invalid" ? "Test again" : "Test connection"}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );

  return (
    <li className={`px-5 py-3.5 ${first ? "" : "border-t border-border-subtle"}`}>
      <div className="grid grid-cols-[20px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 @[560px]:grid-cols-[20px_minmax(0,1fr)_132px_134px]">
        <span className="col-start-1 row-span-3 row-start-1 self-start pt-0 @[560px]:row-span-2 @[560px]:self-center">
          <ProviderLogo provider={provider} />
        </span>

        <span className="col-start-2 row-start-1 flex h-5 min-w-0 items-center text-[13px] leading-5 font-medium">
          <bdi className="truncate">{meta.name}</bdi>
        </span>

        <span className="col-start-2 row-start-2 flex h-[18px] min-w-0 items-center text-xs leading-[18px] text-muted">
          {loading ? (
            <span className="h-3 w-28 animate-pulse rounded bg-surface-muted" aria-hidden />
          ) : entry ? (
            <Crossfade value={isRevealed ? "shown" : "masked"} className="max-w-full">
              {isRevealed ? (
                <bdi dir="ltr" className="font-mono text-[12.5px] leading-[18px] text-secondary">
                  {entry.value}
                </bdi>
              ) : (
                <MaskedKey provider={provider} entry={entry} />
              )}
            </Crossfade>
          ) : (
            <Crossfade value="hint">
              <bdi>
                Get one at <span dir="ltr">{meta.host}</span>
              </bdi>
            </Crossfade>
          )}
        </span>

        <span className="col-start-3 row-start-1 flex items-center @[560px]:col-start-3">
          {loading ? (
            <span className="h-[22px] w-24 animate-pulse rounded-full bg-surface-muted" aria-hidden />
          ) : entry ? (
            statusButton
          ) : (
            <StatusPill state="unset" label={pillLabel} />
          )}
        </span>

        <span className="col-start-2 row-start-3 flex h-[18px] min-w-0 items-center ps-px text-xs leading-[18px] text-muted @[560px]:col-start-3 @[560px]:row-start-2">
          <Crossfade value={metaText} truncate className="max-w-full">
            <bdi>{metaText}</bdi>
          </Crossfade>
        </span>

        <span className="col-start-3 row-start-3 flex items-center justify-end @[560px]:col-start-4 @[560px]:row-span-2 @[560px]:row-start-1">
          {loading ? (
            <span className="h-8 w-32 animate-pulse rounded-full bg-surface-muted" aria-hidden />
          ) : isUndo ? (
            <button
              ref={state.undoRef}
              type="button"
              onClick={state.undoRemove}
              className={`${secondaryButton} border-transparent bg-surface-muted hover:bg-surface-muted`}
            >
              {labels.undo}
            </button>
          ) : entry ? (
            <span className="flex items-center gap-0.5 @[560px]:gap-0.5">
              {entry.value && (
                <IconAction
                  label={
                    isRevealed
                      ? `Hide the ${meta.name} key`
                      : `Reveal the ${meta.name} key for ${Math.round(revealDuration / 1000)} seconds`
                  }
                  tooltip={isRevealed ? "Hide" : "Reveal"}
                  pressed={isRevealed}
                  onClick={() => state.reveal(provider)}
                >
                  {isRevealed && <CountdownRing duration={revealDuration} />}
                  <IconSwap show={isRevealed} reduced={reduced}>
                    {isRevealed ? (
                      <EyeOff size={16} strokeWidth={1.5} aria-hidden />
                    ) : (
                      <Eye size={16} strokeWidth={1.5} aria-hidden />
                    )}
                  </IconSwap>
                </IconAction>
              )}
              {entry.value && (
                <IconAction
                  label={`Copy the ${meta.name} key`}
                  tooltip="Copy"
                  onClick={() => void state.copy(provider)}
                >
                  <IconSwap show={state.copied === provider} reduced={reduced}>
                    {state.copied === provider ? (
                      <Check size={16} strokeWidth={1.5} aria-hidden className="text-success" />
                    ) : (
                      <Copy size={16} strokeWidth={1.5} aria-hidden />
                    )}
                  </IconSwap>
                </IconAction>
              )}
              <IconAction
                label={`${entry.status === "invalid" ? labels.replace : labels.rotate} the ${meta.name} key`}
                tooltip={entry.status === "invalid" ? labels.replace : labels.rotate}
                expanded={formOpen}
                onClick={(event) => state.openForm(provider, "rotate", event.currentTarget)}
              >
                <RotateCw size={16} strokeWidth={1.5} aria-hidden />
              </IconAction>
              <IconAction
                label={`Remove the ${meta.name} key`}
                tooltip="Remove"
                buttonRef={(el) => {
                  if (el) state.removeRefs.current.set(provider, el);
                  else state.removeRefs.current.delete(provider);
                }}
                onClick={() => state.remove(provider)}
              >
                <Trash2 size={16} strokeWidth={1.5} aria-hidden />
              </IconAction>
            </span>
          ) : (
            <button
              type="button"
              aria-label={`Add a${meta.name === "xAI" ? "n" : ""} ${meta.name} key`}
              aria-expanded={formOpen}
              onClick={(event) => state.openForm(provider, "add", event.currentTarget)}
              className={secondaryButton}
            >
              <Plus size={16} strokeWidth={1.5} aria-hidden />
              {labels.addKey}
            </button>
          )}
        </span>
      </div>

      <AnimatePresence initial={false}>
        {formOpen && state.form && (
          <div className="-me-2 ps-8 @[560px]:-me-2.5">
            <KeyForm
              key={`${provider}-${state.form.mode}`}
              form={state.form}
              existing={entry}
              simulated={state.simulated}
              labels={labels}
              onCancel={() => state.closeForm()}
              onSave={(value, onPhase) => void state.saveForm(value, onPhase)}
            />
          </div>
        )}
      </AnimatePresence>
    </li>
  );
}

function IconSwap({ show, reduced, children }: { show: boolean; reduced: boolean; children: React.ReactNode }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={String(show)}
        className="grid place-items-center"
        initial={{ opacity: 0, scale: reduced ? 1 : 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: reduced ? 1 : 0.8 }}
        transition={{ duration: 0.16 }}
      >
        {children}
      </motion.span>
    </AnimatePresence>
  );
}
