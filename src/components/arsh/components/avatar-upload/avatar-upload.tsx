import { Camera, CircleAlert } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { CropStage } from "./crop-stage";
import { GhostButton, OutlineButton, PrimaryButton, ProgressRing } from "./controls";
import { hintFor, initialsOf } from "./image-utils";
import { useAvatarUpload } from "./use-avatar-upload";
import type { AvatarUploadProps } from "./types";

export function AvatarUpload(props: AvatarUploadProps) {
  const {
    name, accept, maxSize, size, label, hint, disabled, onRemove, className, style,
    labels, reduced, photo, phase, crop, setCrop, pending, progress, error, status,
    settled, dragOver, setDragOver, inputRef, avatarBtnRef, selectFile, runUpload,
    saveCrop, cancelCrop, cancelUpload, discard, remove,
  } = useAvatarUpload(props);

  const shownPhoto = phase === "uploading" || phase === "failed" ? pending?.url : photo;
  const inset = phase === "uploading" || phase === "failed";
  const percent = progress === null ? null : Math.round(progress * 100);
  const announced =
    phase === "uploading"
      ? `${labels.uploading} ${percent === null ? "" : `${Math.floor(percent / 25) * 25}%`}`.trim()
      : (error ?? status ?? "");

  const message = (() => {
    if (phase === "uploading")
      return (
        <span>
          {labels.uploading}
          {percent !== null ? (
            <>
              {" "}
              <span className="tabular-nums">{percent}%</span>
            </>
          ) : null}
        </span>
      );
    if (error)
      return (
        <span className="inline-flex items-start gap-1.5 text-[oklch(from_var(--danger)_l_calc(c*1.05)_25)]">
          <CircleAlert className="mt-px size-[13px] shrink-0" strokeWidth={1.5} aria-hidden />
          <span>{error}</span>
        </span>
      );
    if (status) return <span>{status}</span>;
    return <span>{hint ?? hintFor(accept, maxSize)}</span>;
  })();

  return (
    <div
      role="group"
      aria-label={label}
      style={style}
      className={`relative -m-3 rounded-[20px] p-3 font-sans text-[13px] leading-[18.85px] text-foreground [container-type:inline-size] ${
        dragOver ? "bg-surface-muted shadow-[inset_0_0_0_1.5px_var(--accent)]" : ""
      } ${className ?? ""}`}
      onDragOver={(e) => {
        if (disabled || phase === "cropping") return;
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files?.[0];
        if (file) void selectFile(file);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept.join(",")}
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void selectFile(file);
        }}
      />
      <span aria-live="polite" className="sr-only">
        {announced}
      </span>

      {phase === "cropping" && crop ? (
        <CropStage
          crop={crop}
          labels={labels}
          onChange={setCrop}
          onSave={() => void saveCrop()}
          onCancel={cancelCrop}
        />
      ) : (
        <div className="flex items-start gap-[18px] [@container(max-width:400px)]:gap-3.5">
          <div className="relative shrink-0" style={{ width: size, height: size }}>
            <motion.div
              initial={false}
              animate={{ scale: inset ? 0.9 : 1 }}
              transition={pickTransition(reduced, motionTokens.spring.snappy)}
              className="absolute inset-0 overflow-hidden rounded-full bg-surface-muted"
            >
              {shownPhoto ? (
                <img src={shownPhoto} alt="" className="size-full object-cover" draggable={false} />
              ) : (
                <span
                  aria-hidden="true"
                  className="grid size-full place-items-center font-medium text-secondary"
                  style={{ fontSize: Math.round(size * 0.3) }}
                >
                  {initialsOf(name)}
                </span>
              )}
              {inset ? <span className="absolute inset-0 bg-[color-mix(in_oklab,var(--neutral-11)_12%,transparent)]" aria-hidden /> : null}
            </motion.div>
            <AnimatePresence>
              {inset || settled ? (
                <ProgressRing
                  size={size}
                  progress={phase === "failed" ? progress : settled ? 1 : progress}
                  failed={phase === "failed"}
                  settled={settled}
                />
              ) : null}
            </AnimatePresence>
            <button
              ref={avatarBtnRef}
              type="button"
              disabled={disabled || phase === "uploading" || phase === "failed"}
              aria-label={photo ? labels.changePhoto : labels.uploadProfilePhoto}
              onClick={() => inputRef.current?.click()}
              className="group absolute inset-0 cursor-pointer rounded-full [color:var(--neutral-0)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)] disabled:cursor-default"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 grid place-items-center rounded-full bg-[color-mix(in_oklab,var(--neutral-11)_45%,transparent)] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
              >
                <Camera className="size-5" strokeWidth={1.5} />
              </span>
            </button>
          </div>

          <div className="min-w-0 flex-1 pt-0.5">
            <p className="font-medium">{label}</p>
            <div className="mt-1 text-xs leading-[17.4px] text-secondary">{message}</div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {phase === "uploading" ? (
                <OutlineButton onClick={cancelUpload}>{labels.cancelUpload}</OutlineButton>
              ) : phase === "failed" && pending ? (
                <>
                  <PrimaryButton onClick={() => void runUpload(pending)}>
                    {labels.tryAgain}
                  </PrimaryButton>
                  <GhostButton onClick={discard}>{labels.discard}</GhostButton>
                </>
              ) : (
                <>
                  <OutlineButton disabled={disabled} onClick={() => inputRef.current?.click()}>
                    {photo ? labels.replacePhoto : labels.uploadPhoto}
                  </OutlineButton>
                  {photo && onRemove ? (
                    <GhostButton disabled={disabled} onClick={remove}>
                      {labels.remove}
                    </GhostButton>
                  ) : null}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
