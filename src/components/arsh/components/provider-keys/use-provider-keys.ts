import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PROVIDERS, sampleKeys } from "./providers";
import type { ProviderId, ProviderKey, ProviderKeysProps } from "./types";

export interface FormState {
  provider: ProviderId;
  mode: "add" | "rotate";
}

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });

export function useProviderKeys(props: ProviderKeysProps) {
  const { keys: controlled, defaultKeys, onKeysChange, testKey, onSave, onRemove, onCopy } = props;
  const revealDuration = props.revealDuration ?? 5000;
  const undoDuration = props.undoDuration ?? 5000;
  const simulated = !testKey;
  const [internal, setInternal] = useState<ProviderKey[]>(() => defaultKeys ?? sampleKeys(Date.now()));
  const keys = controlled ?? internal;
  const [now, setNow] = useState(() => Date.now());
  const [announcement, setAnnouncement] = useState("");
  const [revealed, setRevealed] = useState<ProviderId | null>(null);
  const [copied, setCopied] = useState<ProviderId | null>(null);
  const [testing, setTesting] = useState<ProviderId | null>(null);
  const [form, setForm] = useState<FormState | null>(null);
  const [undo, setUndo] = useState<{ provider: ProviderId; key: ProviderKey } | null>(null);
  const timers = useRef<number[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const undoRef = useRef<HTMLButtonElement | null>(null);
  const removeRefs = useRef(new Map<ProviderId, HTMLButtonElement>());

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  useEffect(() => {
    const clock = window.setInterval(() => setNow(Date.now()), 30_000);
    const pending = timers.current;
    return () => {
      window.clearInterval(clock);
      pending.forEach((t) => window.clearTimeout(t));
      abortRef.current?.abort();
    };
  }, []);

  const announce = useCallback(
    (message: string) => {
      setAnnouncement("");
      requestAnimationFrame(() =>
        setAnnouncement(simulated ? `${message} Simulated, nothing was sent.` : message),
      );
    },
    [simulated],
  );

  const commit = useCallback(
    (next: ProviderKey[]) => {
      if (!controlled) setInternal(next);
      onKeysChange?.(next);
    },
    [controlled, onKeysChange],
  );

  const byProvider = useMemo(() => {
    const map = new Map<ProviderId, ProviderKey>();
    for (const key of keys) map.set(key.provider, key);
    return map;
  }, [keys]);

  const runTest = useCallback(
    async (provider: ProviderId, key?: string) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      if (testKey) return testKey({ provider, key, signal: controller.signal });
      await wait(900, controller.signal);
      const stored = byProvider.get(provider);
      if (!key && stored?.status === "invalid") {
        return { ok: false as const, error: stored.error ?? "401 Unauthorized" };
      }
      return { ok: true as const };
    },
    [byProvider, testKey],
  );

  const reveal = useCallback(
    (provider: ProviderId) => {
      if (revealed === provider) {
        setRevealed(null);
        return;
      }
      setRevealed(provider);
      announce(`${PROVIDERS[provider].name} key shown for ${Math.round(revealDuration / 1000)} seconds.`);
      later(() => setRevealed((current) => (current === provider ? null : current)), revealDuration);
    },
    [announce, later, revealDuration, revealed],
  );

  const copy = useCallback(
    async (provider: ProviderId) => {
      const value = byProvider.get(provider)?.value;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
      } catch {
        /* clipboard unavailable; still confirm in the simulated demo */
      }
      setCopied(provider);
      onCopy?.(provider);
      announce(`${PROVIDERS[provider].name} key copied.`);
      later(() => setCopied((current) => (current === provider ? null : current)), 1600);
    },
    [announce, byProvider, later, onCopy],
  );

  const retest = useCallback(
    async (provider: ProviderId) => {
      if (testing) return;
      setTesting(provider);
      try {
        const result = await runTest(provider);
        const stored = byProvider.get(provider);
        if (!stored) return;
        const next = keys.map((key) =>
          key.provider === provider
            ? { ...key, status: result.ok ? ("connected" as const) : ("invalid" as const), checkedAt: Date.now(), error: result.ok ? undefined : result.error }
            : key,
        );
        commit(next);
        setNow(Date.now());
        announce(
          result.ok
            ? `${PROVIDERS[provider].name} connection verified.`
            : `${PROVIDERS[provider].name} rejected the key: ${result.error}.`,
        );
      } catch {
        /* aborted */
      } finally {
        setTesting(null);
      }
    },
    [announce, byProvider, commit, keys, runTest, testing],
  );

  const openForm = useCallback((provider: ProviderId, mode: "add" | "rotate", trigger: HTMLElement) => {
    triggerRef.current = trigger;
    setForm({ provider, mode });
  }, []);

  const closeForm = useCallback((restoreFocus = true) => {
    abortRef.current?.abort();
    setForm(null);
    if (restoreFocus) triggerRef.current?.focus();
  }, []);

  const saveForm = useCallback(
    async (value: string, onPhase: (phase: "testing" | "saved" | "error", error?: string) => void) => {
      if (!form) return;
      onPhase("testing");
      try {
        const result = await runTest(form.provider, value);
        if (!result.ok) {
          onPhase("error", result.error);
          announce(`${PROVIDERS[form.provider].name} rejected the key: ${result.error}.`);
          return;
        }
        onPhase("saved");
        const entry: ProviderKey = { provider: form.provider, status: "connected", value, checkedAt: Date.now() };
        commit([...keys.filter((key) => key.provider !== form.provider), entry]);
        onSave?.(form.provider, value, form.mode);
        announce(
          form.mode === "add"
            ? `${PROVIDERS[form.provider].name} key added and connected.`
            : `${PROVIDERS[form.provider].name} key rotated and connected.`,
        );
        later(() => closeForm(false), 750);
      } catch {
        /* aborted while testing */
      }
    },
    [announce, closeForm, commit, form, keys, later, onSave, runTest],
  );

  const remove = useCallback(
    (provider: ProviderId) => {
      const stored = byProvider.get(provider);
      if (!stored) return;
      if (revealed === provider) setRevealed(null);
      commit(keys.filter((key) => key.provider !== provider));
      setUndo({ provider, key: stored });
      announce(`${PROVIDERS[provider].name} key removed. Undo is available for ${Math.round(undoDuration / 1000)} seconds.`);
      requestAnimationFrame(() => undoRef.current?.focus());
      later(() => {
        setUndo((current) => {
          if (current?.provider === provider) onRemove?.(provider);
          return current?.provider === provider ? null : current;
        });
      }, undoDuration);
    },
    [announce, byProvider, commit, keys, later, onRemove, revealed, undoDuration],
  );

  const undoRemove = useCallback(() => {
    if (!undo) return;
    commit([...keys, undo.key]);
    announce(`${PROVIDERS[undo.provider].name} key restored.`);
    const provider = undo.provider;
    setUndo(null);
    requestAnimationFrame(() => removeRefs.current.get(provider)?.focus());
  }, [announce, commit, keys, undo]);

  return {
    keys, byProvider, now, announcement, revealed, copied, testing, form, undo, simulated,
    reveal, copy, retest, openForm, closeForm, saveForm, remove, undoRemove, undoRef, removeRefs,
  };
}
