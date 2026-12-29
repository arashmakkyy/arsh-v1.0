import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, TriangleAlert, X } from "lucide-react";
import { CopySecretButton } from "./parts";
import { motionTokens, pickTransition } from "./motion";
import type { ApiKeyEnvironment, ApiKeyScopeOption, ApiKeysLabels } from "./types";

export interface CreateDraft {
  name: string;
  environment: ApiKeyEnvironment;
  scopes: string[];
}

const primaryBtn =
  "h-[38px] shrink-0 cursor-pointer rounded-[14px] border border-accent bg-accent px-4 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-white transition-colors hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent dark:text-[oklch(19%_0_0)]";

function PanelShell({
  title,
  labels,
  onClose,
  children,
}: {
  title: string;
  labels: ApiKeysLabels;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, scale: 0.99 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={pickTransition(reduced, motionTokens.spring.gentle)}
      className="rounded-[20px] bg-surface-muted"
    >
      <div className="flex h-8 items-center gap-2.5 ps-3.5">
        <button
          type="button"
          aria-label={labels.close}
          onClick={onClose}
          className="-ms-2 flex size-8 cursor-pointer items-center justify-center rounded-[10px] text-secondary transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)] focus-visible:outline-2 focus-visible:outline-accent"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
        <span className="text-[13px] leading-[18.85px] font-medium text-foreground">{title}</span>
      </div>
      <div className="px-3.5 pt-1 pb-3.5">{children}</div>
    </motion.div>
  );
}

export function CreateKeyPanel({
  labels,
  scopeOptions,
  onCancel,
  onGenerate,
}: {
  labels: ApiKeysLabels;
  scopeOptions: ApiKeyScopeOption[];
  onCancel: () => void;
  onGenerate: (draft: CreateDraft) => void;
}) {
  const [name, setName] = useState("");
  const [env, setEnv] = useState<ApiKeyEnvironment>("test");
  const [scopes, setScopes] = useState<string[]>(["customers:read"]);
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => inputRef.current?.focus(), []);

  const toggleScope = (id: string) =>
    setScopes((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));
  const submit = () => {
    if (!name.trim()) {
      setError(true);
      inputRef.current?.focus();
      return;
    }
    onGenerate({ name: name.trim(), environment: env, scopes });
  };

  return (
    <PanelShell title={labels.createKey} labels={labels} onClose={onCancel}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="grid gap-x-4 gap-y-3 @min-[561px]:grid-cols-[minmax(0,1fr)_auto]">
          <div className="grid content-start gap-1.5">
            <label htmlFor="api-keys-name" className="text-[13px] leading-[18.85px] font-medium text-foreground">
              {labels.name}
            </label>
            <input
              id="api-keys-name"
              ref={inputRef}
              type="text"
              value={name}
              placeholder={labels.namePlaceholder}
              aria-invalid={error || undefined}
              aria-describedby={error ? "api-keys-name-error" : undefined}
              onChange={(e) => {
                setName(e.target.value);
                if (e.target.value.trim()) setError(false);
              }}
              className={
                "h-[38px] w-full rounded-lg border bg-surface px-3 text-[13px] leading-[18.85px] text-foreground outline-none placeholder:text-muted " +
                (error ? "border-danger" : "border-border focus:border-accent")
              }
            />
            {error ? (
              <p id="api-keys-name-error" className="text-xs leading-[17.4px] text-danger">
                <bdi>{labels.nameError}</bdi>
              </p>
            ) : null}
          </div>
          <div className="grid content-start gap-1.5">
            <span className="text-[13px] leading-[18.85px] font-medium text-foreground">
              {labels.environment}
            </span>
            <div
              role="group"
              aria-label={labels.environment}
              className="flex w-fit rounded-[10px] border border-border bg-surface-muted p-0.5"
            >
              {(["test", "live"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={env === value}
                  onClick={() => setEnv(value)}
                  className={
                    "h-[30px] cursor-pointer rounded-lg px-3 text-[13px] leading-[18.85px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent " +
                    (env === value
                      ? "bg-surface text-accent shadow-[0_1px_2px_color-mix(in_oklab,var(--foreground)_12%,transparent)]"
                      : "text-muted hover:text-secondary")
                  }
                >
                  {value === "test" ? labels.test : labels.live}
                </button>
              ))}
            </div>
          </div>
        </div>
        <fieldset className="mt-4">
          <legend className="text-[13px] leading-[18.85px] font-medium text-foreground">
            {labels.scopes}
          </legend>
          <div className="mt-2 grid gap-x-8 gap-y-3 @min-[561px]:grid-cols-2">
            {scopeOptions.map((scope) => {
              const checked = scopes.includes(scope.id);
              return (
                <label
                  key={scope.id}
                  className="flex cursor-pointer items-start justify-between gap-4"
                >
                  <span className="grid min-w-0 gap-0.5">
                    <span className="font-mono text-xs leading-[17.4px] font-medium text-foreground">
                      {scope.id}
                    </span>
                    <span className="text-xs leading-[17.4px] text-muted">{scope.description}</span>
                  </span>
                  <span className="relative mt-0.5 shrink-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleScope(scope.id)}
                      className="peer absolute inset-0 size-[18px] cursor-pointer opacity-0"
                    />
                    <span
                      aria-hidden="true"
                      className={
                        "flex size-[18px] items-center justify-center rounded-[5px] border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent " +
                        (checked ? "border-accent bg-accent text-white" : "border-border-strong bg-surface text-transparent")
                      }
                    >
                      <Check aria-hidden="true" className="size-3" strokeWidth={2.5} />
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs leading-[17.4px] text-muted">
            <bdi>{env === "test" ? labels.testNote : labels.liveNote}</bdi>
          </p>
          <div className="ms-auto flex items-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="h-[38px] cursor-pointer rounded-[14px] px-4 text-[13px] leading-[18.85px] font-medium text-secondary transition-colors hover:bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)] focus-visible:outline-2 focus-visible:outline-accent"
            >
              {labels.cancel}
            </button>
            <button type="submit" className={primaryBtn}>
              {labels.generateKey}
            </button>
          </div>
        </div>
      </form>
    </PanelShell>
  );
}

export function RevealPanel({
  labels,
  secret,
  onDone,
  onCopyResult,
}: {
  labels: ApiKeysLabels;
  secret: string;
  onDone: () => void;
  onCopyResult: (ok: boolean) => void;
}) {
  return (
    <PanelShell title={labels.keyCreated} labels={labels} onClose={onDone}>
      <div className="grid gap-1.5">
        <span className="text-[13px] leading-[18.85px] font-medium text-foreground">
          {labels.secretKey}
        </span>
        <div className="relative flex h-[38px] items-center rounded-lg border border-[color-mix(in_oklab,var(--accent)_45%,transparent)] bg-surface ps-3 pe-24">
          <code className="min-w-0 truncate font-mono text-[13px] leading-[18.85px] text-foreground" dir="ltr">
            {secret}
          </code>
          <CopySecretButton secret={secret} labels={labels} onResult={onCopyResult} />
        </div>
      </div>
      <p className="mt-3 flex items-start gap-1.5 text-[13px] leading-[18.85px] text-secondary">
        <TriangleAlert aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-tone-amber" />
        <bdi className="min-w-0">{labels.revealNote}</bdi>
      </p>
      <div className="mt-4 flex justify-end">
        <button type="button" onClick={onDone} className={primaryBtn}>
          {labels.done}
        </button>
      </div>
    </PanelShell>
  );
}
