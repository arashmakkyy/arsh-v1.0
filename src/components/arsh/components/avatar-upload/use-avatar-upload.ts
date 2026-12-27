import { useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import {
  cropToBlob,
  formatSize,
  loadImage,
  typeName,
  type CropState,
} from "./image-utils";
import {
  DEFAULT_LABELS,
  type AvatarUploadError,
  type AvatarUploadProps,
} from "./types";

export type AvatarUploadPhase = "idle" | "cropping" | "uploading" | "failed";

export interface PendingUpload {
  blob: Blob;
  url: string;
  original: File;
}

export function useAvatarUpload(props: AvatarUploadProps) {
  const {
    name,
    src,
    onUpload,
    onRemove,
    onError,
    accept = ["image/png", "image/jpeg", "image/webp"],
    maxSize = 5_242_880,
    size = 88,
    outputSize = 512,
    label = "Profile photo",
    hint,
    disabled = false,
    className,
    style,
  } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const reduced = useReducedMotion();

  const [photo, setPhoto] = useState<string | undefined>(src);
  const [phase, setPhase] = useState<AvatarUploadPhase>("idle");
  const [crop, setCrop] = useState<CropState | null>(null);
  const [pending, setPending] = useState<PendingUpload | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [settled, setSettled] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const avatarBtnRef = useRef<HTMLButtonElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const objectUrls = useRef(new Set<string>());
  const prevSrc = useRef(src);

  useEffect(() => {
    if (prevSrc.current !== src) {
      prevSrc.current = src;
      setPhoto(src);
    }
  }, [src]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
      objectUrls.current.forEach((u) => URL.revokeObjectURL(u));
    },
    [],
  );

  const makeUrl = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    objectUrls.current.add(url);
    return url;
  };

  const fail = useCallback(
    (code: AvatarUploadError["code"], message: string) => {
      setError(message);
      setStatus(null);
      onError?.({ code, message });
    },
    [onError],
  );

  const selectFile = useCallback(
    async (file: File) => {
      if (disabled) return;
      if (!accept.includes(file.type)) {
        const kind = typeName(file.type || "file/unknown");
        const names = accept.map(typeName);
        const list =
          names.length > 1
            ? `${names.slice(0, -1).join(", ")} or ${names[names.length - 1]}`
            : names[0];
        fail("type", `${kind} files aren’t supported. Choose a ${list}.`);
        return;
      }
      if (file.size > maxSize) {
        fail(
          "size",
          `That photo is ${formatSize(file.size)}. Choose one up to ${formatSize(maxSize)}.`,
        );
        return;
      }
      const url = makeUrl(file);
      try {
        const img = await loadImage(url);
        setError(null);
        setStatus(null);
        setCrop({ file, url, width: img.naturalWidth, height: img.naturalHeight, zoom: 1, x: 0, y: 0 });
        setPhase("cropping");
      } catch {
        fail("decode", "That photo couldn’t be read. Choose a different one.");
      }
    },
    [accept, disabled, fail, maxSize],
  );

  useImperativeHandle(props.ref, () => ({
    open: () => inputRef.current?.click(),
    selectFile: (file: File) => void selectFile(file),
  }));

  // Focus the crop area when it opens.
  useEffect(() => {
    if (phase === "cropping") {
      document
        .querySelector<HTMLElement>("[data-arsh-crop-area]")
        ?.focus({ preventScroll: true });
    }
  }, [phase]);

  const runUpload = useCallback(
    async (item: PendingUpload) => {
      const controller = new AbortController();
      abortRef.current = controller;
      setPhase("uploading");
      setProgress(null);
      setError(null);
      setStatus(null);
      try {
        const result = await onUpload(item.blob, {
          report: (p) => setProgress(Math.min(1, Math.max(0, p))),
          signal: controller.signal,
          original: item.original,
        });
        if (controller.signal.aborted) return;
        setPhoto(typeof result === "string" && result ? result : item.url);
        setPending(null);
        setPhase("idle");
        setProgress(null);
        setStatus(labels.photoUpdated);
        setSettled(true);
        window.setTimeout(() => setSettled(false), 520);
        avatarBtnRef.current?.focus({ preventScroll: true });
      } catch (err) {
        if (controller.signal.aborted) return;
        setPhase("failed");
        fail(
          "upload",
          err instanceof Error && err.message
            ? err.message
            : "Upload failed. Your previous photo is unchanged.",
        );
      }
    },
    [fail, labels.photoUpdated, onUpload],
  );

  const saveCrop = async () => {
    if (!crop) return;
    try {
      const blob = await cropToBlob(crop, outputSize);
      const item: PendingUpload = { blob, url: makeUrl(blob), original: crop.file };
      setPending(item);
      setCrop(null);
      void runUpload(item);
    } catch {
      fail("decode", "That photo couldn’t be read. Choose a different one.");
    }
  };

  const cancelCrop = () => {
    setCrop(null);
    setPhase("idle");
    avatarBtnRef.current?.focus({ preventScroll: true });
  };

  const cancelUpload = () => {
    abortRef.current?.abort();
    setPending(null);
    setPhase("idle");
    setProgress(null);
    avatarBtnRef.current?.focus({ preventScroll: true });
  };

  const discard = () => {
    setPending(null);
    setPhase("idle");
    setError(null);
    avatarBtnRef.current?.focus({ preventScroll: true });
  };

  const remove = () => {
    setPhoto(undefined);
    setError(null);
    setStatus(labels.photoRemoved);
    onRemove?.();
    avatarBtnRef.current?.focus({ preventScroll: true });
  };
  return {
    name, accept, maxSize, size, label, hint, disabled, onRemove, className, style,
    labels, reduced, photo, phase, crop, setCrop, pending, progress, error, status,
    settled, dragOver, setDragOver, inputRef, avatarBtnRef, selectFile, runUpload,
    saveCrop, cancelCrop, cancelUpload, discard, remove,
  };
}
