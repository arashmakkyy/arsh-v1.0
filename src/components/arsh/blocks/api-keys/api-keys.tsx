import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";
import { CreateKeyPanel, RevealPanel, type CreateDraft } from "./create-panel";
import { KeyRow } from "./key-row";
import { SAMPLE_KEYS, SAMPLE_SCOPES } from "./sample-data";
import { motionTokens, pickTransition } from "./motion";
import { DEFAULT_LABELS, type ApiKeyEnvironment, type ApiKeyItem, type ApiKeysProps } from "./types";

export type {
  ApiKeyEnvironment,
  ApiKeyItem,
  ApiKeyScopeOption,
  ApiKeysLabels,
  ApiKeysProps,
} from "./types";

const SECRET_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
function simulatedSecret(environment: ApiKeyEnvironment): string {
  const bytes = new Uint8Array(40);
  crypto.getRandomValues(bytes);
  const body = [...bytes].map((b) => SECRET_CHARS[b % SECRET_CHARS.length]).join("");
  return `sk_${environment}_${body}`;
}

type PanelState =
  | { kind: "closed" }
  | { kind: "create" }
  | { kind: "reveal"; secret: string; keyId: string; keyName: string };

export function ApiKeys({
  initialKeys = SAMPLE_KEYS,
  scopeOptions = SAMPLE_SCOPES,
  labels: labelOverrides,
  currentUser = "Sofia Ramirez",
  todayLabel = "Sep 22, 2026",
  generateSecret = simulatedSecret,
  onCreateKey,
  onRevokeKey,
  className = "",
}: ApiKeysProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const reduced = useReducedMotion();
  const [keys, setKeys] = useState<ApiKeyItem[]>(initialKeys);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [panel, setPanel] = useState<PanelState>({ kind: "closed" });
  const [announcement, setAnnouncement] = useState(labels.hint);
  const createBtnRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (panel.kind !== "closed") wasOpenRef.current = true;
    else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      createBtnRef.current?.focus();
    }
  }, [panel.kind]);

  const closePanel = useCallback(() => setPanel({ kind: "closed" }), []);

  useEffect(() => {
    if (panel.kind === "closed") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closePanel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [panel.kind, closePanel]);

  const handleGenerate = (draft: CreateDraft) => {
    const secret = generateSecret(draft.environment);
    const item: ApiKeyItem = {
      id: `key-${secret.slice(-8)}`,
      name: draft.name,
      environment: draft.environment,
      masked: `sk_${draft.environment}_••••${secret.slice(-4)}`,
      scopes: draft.scopes,
      lastUsedLabel: "Never used",
      createdLabel: todayLabel,
      createdBy: currentUser,
      lastRequestLabel: "No requests yet",
      requests30d: "0",
    };
    setKeys((prev) => [item, ...prev]);
    setPanel({ kind: "reveal", secret, keyId: item.id, keyName: item.name });
    setAnnouncement(`${item.name} created. Copy the secret now, it will not be shown again.`);
    onCreateKey?.(item);
  };

  const handleRevoke = (item: ApiKeyItem) => {
    setKeys((prev) => prev.filter((k) => k.id !== item.id));
    setExpandedId((prev) => (prev === item.id ? null : prev));
    setAnnouncement(`${item.name} revoked.`);
    onRevokeKey?.(item);
  };

  return (
    <section
      className={`@container mx-auto w-full max-w-[1024px] px-5 pt-8 pb-4 font-sans text-[13px] leading-[18.85px] tracking-[-0.005em] text-foreground ${className}`}
    >
      <header>
        <h2 className="text-[15px] leading-[16.5px] font-medium">{labels.title}</h2>
        <p className="mt-[3px] text-secondary">
          <bdi>{labels.subtitle}</bdi>
        </p>
      </header>

      <div className="mt-4">
        <AnimatePresence mode="wait" initial={false}>
          {panel.kind === "closed" ? (
            <motion.div
              key="toolbar"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={pickTransition(reduced, { duration: motionTokens.duration.fast })}
              className="flex h-9 items-start justify-between gap-4 overflow-hidden"
            >
              <p className="mt-[9px] text-secondary">
                <bdi className="inline-flex items-center gap-1">
                  <span className="font-medium text-foreground">{keys.length}</span>
                  {labels.activeKeys}
                </bdi>
              </p>
              <button
                ref={createBtnRef}
                type="button"
                onClick={() => {
                  setPanel({ kind: "create" });
                  setAnnouncement(labels.formHint);
                }}
                className="flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-[13px] border border-accent bg-accent px-3 font-medium whitespace-nowrap text-white transition-colors hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent dark:text-[oklch(19%_0_0)]"
              >
                <Plus aria-hidden="true" className="size-4" />
                {labels.createKey}
              </button>
            </motion.div>
          ) : panel.kind === "create" ? (
            <motion.div
              key="create"
              initial={reduced ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={pickTransition(reduced, motionTokens.spring.gentle)}
              className="overflow-hidden"
            >
              <CreateKeyPanel
                labels={labels}
                scopeOptions={scopeOptions}
                onCancel={closePanel}
                onGenerate={handleGenerate}
              />
            </motion.div>
          ) : (
            <motion.div
              key="reveal"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={pickTransition(reduced, motionTokens.spring.gentle)}
              className="overflow-hidden"
            >
              <RevealPanel
                labels={labels}
                secret={panel.secret}
                onDone={() => {
                  setAnnouncement(
                    `${panel.keyName} added. Only its last four characters stay visible.`,
                  );
                  closePanel();
                }}
                onCopyResult={(ok) =>
                  setAnnouncement(
                    ok
                      ? "Secret copied. Paste it into your secrets manager."
                      : "Copy failed. Select the secret and copy it manually.",
                  )
                }
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="-mx-3.5 mt-4 grid pt-1.5">
        <AnimatePresence initial={false}>
          {keys.map((item) => (
            <KeyRow
              key={item.id}
              item={item}
              labels={labels}
              expanded={expandedId === item.id}
              highlighted={panel.kind === "reveal" && panel.keyId === item.id}
              onToggle={() => {
                const next = expandedId === item.id ? null : item.id;
                setExpandedId(next);
                if (next) setAnnouncement(`${item.name} details opened`);
              }}
              onRevoke={() => handleRevoke(item)}
            />
          ))}
        </AnimatePresence>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </section>
  );
}
