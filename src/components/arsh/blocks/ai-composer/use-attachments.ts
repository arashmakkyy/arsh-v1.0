import { useCallback, useEffect, useRef, useState } from "react";
import type { AiComposerLabels, ComposerAttachment } from "./types";

let nextId = 1;
const MAX_BYTES = 20 * 1024 * 1024;

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function useAttachments(labels: AiComposerLabels, announce: (msg: string) => void) {
  const [attachments, setAttachments] = useState<ComposerAttachment[]>([]);
  const timers = useRef(new Map<string, number>());
  const labelsRef = useRef(labels);
  labelsRef.current = labels;

  const clearTimer = (id: string) => {
    const t = timers.current.get(id);
    if (t) window.clearInterval(t);
    timers.current.delete(id);
  };

  const startUpload = useCallback(
    (att: ComposerAttachment) => {
      const timer = window.setInterval(() => {
        setAttachments(prev =>
          prev.map(a => {
            if (a.id !== att.id || a.status !== "uploading") return a;
            const progress = Math.min(1, a.progress + 0.14 + Math.random() * 0.16);
            return { ...a, progress, status: progress >= 1 ? "done" : "uploading" };
          }),
        );
      }, 110);
      timers.current.set(att.id, timer);
    },
    [],
  );

  // Resolve "done" chips to "ready" after the check has shown.
  useEffect(() => {
    for (const att of attachments) {
      if (att.status === "done") {
        clearTimer(att.id);
        announce(labelsRef.current.status.uploaded(att.name));
        const t = window.setTimeout(() => {
          setAttachments(prev => prev.map(a => (a.id === att.id && a.status === "done" ? { ...a, status: "ready" } : a)));
        }, 1100);
        return () => window.clearTimeout(t);
      }
    }
  }, [attachments, announce]);

  useEffect(() => {
    const map = timers.current;
    return () => {
      map.forEach(t => window.clearInterval(t));
    };
  }, []);

  const add = useCallback(
    (att: ComposerAttachment) => {
      setAttachments(prev => [...prev, att]);
      if (att.status === "uploading") startUpload(att);
      if (att.status === "error") announce(labelsRef.current.status.uploadFailed(att.name));
    },
    [announce, startUpload],
  );

  const addFiles = useCallback(
    (files: FileList | File[]) => {
      for (const file of Array.from(files)) {
        const id = `att-${nextId++}`;
        const tooLarge = file.size > MAX_BYTES;
        add({
          id,
          name: file.name,
          detail: formatSize(file.size),
          status: tooLarge ? "error" : "uploading",
          progress: 0,
          source: "file",
          file,
          error: tooLarge ? labelsRef.current.tooLarge : undefined,
          thumbUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
        });
      }
    },
    [add],
  );

  const addSimulated = useCallback(
    (source: "drive" | "github" | "screenshot") => {
      const sample = {
        drive: { name: "Q4 pricing model", detail: "Google Sheets, 412 KB" },
        github: { name: "checkout.tsx", detail: "GitHub, src/app/checkout" },
        screenshot: { name: "Screenshot.png", detail: "PNG, 1.2 MB" },
      }[source];
      add({
        id: `att-${nextId++}`,
        name: sample.name,
        detail: sample.detail,
        status: "uploading",
        progress: 0,
        source,
      });
    },
    [add],
  );

  const addPaste = useCallback(
    (text: string) => {
      const lines = text.split("\n").length;
      add({
        id: `att-${nextId++}`,
        name: labelsRef.current.pastedText(lines),
        detail: `${text.length.toLocaleString()} characters`,
        status: "ready",
        progress: 1,
        source: "paste",
        text,
      });
      announce(labelsRef.current.status.pasted);
    },
    [add, announce],
  );

  const remove = useCallback((id: string) => {
    clearTimer(id);
    setAttachments(prev => {
      const att = prev.find(a => a.id === id);
      if (att?.thumbUrl) URL.revokeObjectURL(att.thumbUrl);
      return prev.filter(a => a.id !== id);
    });
  }, []);

  const clear = useCallback(() => setAttachments([]), []);
  const uploading = attachments.some(a => a.status === "uploading");

  return { attachments, addFiles, addSimulated, addPaste, remove, clear, uploading };
}
