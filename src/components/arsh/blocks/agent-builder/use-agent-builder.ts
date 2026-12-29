import { useCallback, useEffect, useRef, useState } from "react";
import { sampleAgentConfig, samplePublishedConfig } from "./sample-data";
import { useTestChat } from "./use-test-chat";
import type { AgentBuilderProps, AgentConfig, AgentFile } from "./types";

const MAX_SIMULATED_BYTES = 20 * 1024 * 1024;

function comparable(config: AgentConfig) {
  return JSON.stringify({
    ...config,
    files: config.files
      .filter(f => (f.status ?? "ready") === "ready")
      .map(f => ({ id: f.id, name: f.name, size: f.size })),
  });
}

let uid = 0;
const nextId = (prefix: string) => `${prefix}-${++uid}`;

export function useAgentBuilder(props: AgentBuilderProps, announce: (text: string) => void) {
  const isSample = props.config == null && props.defaultConfig == null;
  const [inner, setInner] = useState<AgentConfig>(() =>
    isSample
      ? {
          ...sampleAgentConfig,
          files: sampleAgentConfig.files.map((f, i) =>
            i === 2 ? { ...f, status: "uploading" as const, progress: 0 } : f,
          ),
        }
      : (props.defaultConfig ?? sampleAgentConfig),
  );
  const config = props.config ?? inner;
  const [published, setPublished] = useState<AgentConfig>(
    () => props.publishedConfig ?? (isSample ? samplePublishedConfig : (props.defaultConfig ?? sampleAgentConfig)),
  );
  const [version, setVersion] = useState(props.version ?? 12);
  const [publishState, setPublishState] = useState<"idle" | "publishing" | "failed">("idle");
  const rootRef = useRef<HTMLElement | null>(null);
  const timers = useRef<number[]>([]);
  const controllers = useRef(new Map<string, AbortController>());
  const configRef = useRef(config);
  configRef.current = config;

  const setConfig = useCallback(
    (next: AgentConfig) => {
      if (props.config == null) setInner(next);
      props.onConfigChange?.(next);
    },
    [props],
  );

  const patchFile = useCallback(
    (id: string, patch: Partial<AgentFile>) => {
      const current = configRef.current;
      setConfig({
        ...current,
        files: current.files.map(f => (f.id === id ? { ...f, ...patch } : f)),
      });
    },
    [setConfig],
  );

  const runUpload = useCallback(
    (entry: AgentFile, file: File | null) => {
      const controller = new AbortController();
      controllers.current.set(entry.id, controller);
      const report = (progress: number) =>
        patchFile(entry.id, { status: "uploading", progress: Math.min(1, progress) });
      const done = () => {
        controllers.current.delete(entry.id);
        patchFile(entry.id, { status: "ready", progress: 1, error: undefined });
        announce(
          props.onUpload
            ? `${entry.name} added.`
            : `${entry.name} added. Simulated, nothing was uploaded.`,
        );
      };
      const fail = (error: unknown) => {
        controllers.current.delete(entry.id);
        const message = error instanceof Error ? error.message : "Upload failed";
        patchFile(entry.id, { status: "failed", error: message });
        announce(`${entry.name} failed to upload. ${message}`);
      };
      if (props.onUpload && file) {
        props.onUpload(file, report, controller.signal).then(done, fail);
        return;
      }
      if (file && file.size > MAX_SIMULATED_BYTES) {
        fail(new Error("File is over 20 MB"));
        return;
      }
      const started = performance.now();
      const tick = () => {
        if (controller.signal.aborted) return;
        const progress = Math.min(1, (performance.now() - started) / 2400);
        report(progress);
        if (progress >= 1) done();
        else timers.current.push(window.setTimeout(tick, 90));
      };
      tick();
    },
    [announce, patchFile, props],
  );

  // The sample's last file uploads once the card is on screen.
  useEffect(() => {
    if (!isSample) return;
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      entries => {
        if (!entries.some(e => e.isIntersecting)) return;
        observer.disconnect();
        const pending = configRef.current.files.find(f => f.status === "uploading");
        if (pending) runUpload(pending, null);
      },
      { threshold: 0.25 },
    );
    observer.observe(root);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSample]);

  useEffect(
    () => () => {
      timers.current.forEach(t => window.clearTimeout(t));
      controllers.current.forEach(c => c.abort());
    },
    [],
  );

  const addFiles = useCallback(
    (files: File[]) => {
      const entries: AgentFile[] = files.map(file => ({
        id: nextId("file"),
        name: file.name,
        size: file.size,
        status: "uploading",
        progress: 0,
      }));
      const current = configRef.current;
      setConfig({ ...current, files: [...current.files, ...entries] });
      entries.forEach((entry, i) => runUpload(entry, files[i] ?? null));
    },
    [runUpload, setConfig],
  );

  const removeFile = useCallback(
    (id: string) => {
      controllers.current.get(id)?.abort();
      controllers.current.delete(id);
      const current = configRef.current;
      setConfig({ ...current, files: current.files.filter(f => f.id !== id) });
    },
    [setConfig],
  );

  const retryFile = useCallback(
    (id: string) => {
      const entry = configRef.current.files.find(f => f.id === id);
      if (!entry) return;
      patchFile(id, { status: "uploading", progress: 0, error: undefined });
      runUpload({ ...entry, status: "uploading", progress: 0 }, null);
    },
    [patchFile, runUpload],
  );

  const unsaved = comparable(config) !== comparable(published);

  const publish = useCallback(async () => {
    if (publishState === "publishing") return;
    setPublishState("publishing");
    const controller = new AbortController();
    controllers.current.set("publish", controller);
    try {
      if (props.onPublish) await props.onPublish(configRef.current, controller.signal);
      else await new Promise(resolve => timers.current.push(window.setTimeout(resolve, 1100)));
      const nextVersion = version + 1;
      setVersion(nextVersion);
      setPublished(configRef.current);
      setPublishState("idle");
      announce(
        props.onPublish
          ? `Published version ${nextVersion}.`
          : `Published version ${nextVersion}. Simulated, nothing was deployed.`,
      );
    } catch {
      setPublishState("failed");
      announce("Couldn't publish. Try again.");
    } finally {
      controllers.current.delete("publish");
    }
  }, [announce, props, publishState, version]);

  const chat = useTestChat(props, announce, timers, controllers, configRef);

  return {
    rootRef,
    config,
    setConfig,
    version,
    unsaved,
    publishState,
    publish,
    addFiles,
    removeFile,
    retryFile,
    messages: chat.messages,
    busy: chat.busy,
    send: chat.send,
    stopReply: chat.stopReply,
    resetChat: chat.resetChat,
  };
}
