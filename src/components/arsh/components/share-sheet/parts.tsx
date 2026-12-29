import { Check, LoaderCircle, X } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode, RefObject } from "react";
import { motionTokens } from "../../lib/motion-tokens";
import type { ShareChannel, SharePerson, ShareSheetLabels } from "./types";

/** Accent fill that lightens in dark mode so the white label stays readable. */
export const ACCENT_FILL =
  "[--ss-fill:var(--accent)] dark:[--ss-fill:oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] bg-[var(--ss-fill)] text-[var(--control-thumb)]";
/** Accent ink (checks, rings) lifted further in dark mode. */
export const ACCENT_INK =
  "[--ss-ink:var(--accent)] dark:[--ss-ink:oklch(from_var(--accent)_calc(max(l,min(l+0.18,0.72)))_c_h)]";
export const DANGER_TEXT = "text-[oklch(from_var(--danger)_0.54_0.21_25)]";
export const SUCCESS_TEXT = "text-[oklch(from_var(--success)_0.52_0.15_150)]";

export function Spinner({ size = 16 }: { size?: number }) {
  return (
    <LoaderCircle
      size={size}
      strokeWidth={1.5}
      aria-hidden="true"
      className="animate-spin motion-reduce:animate-[spin_2.4s_linear_infinite]"
    />
  );
}

export function FaceStack({ faces, active }: { faces: ReactNode[]; active: number }) {
  return (
    <span className="relative grid">
      {faces.map((face, i) => (
        <motion.span
          key={i}
          aria-hidden={i !== active}
          className="col-start-1 row-start-1 flex items-center justify-center gap-2 whitespace-nowrap"
          initial={false}
          animate={{
            opacity: i === active ? 1 : 0,
            filter: i === active ? "blur(0px)" : "blur(3px)",
            scale: i === active ? 1 : 0.92,
            visibility: i === active ? "inherit" : "hidden",
          }}
          transition={{ duration: 0.16, ease: motionTokens.ease.standard,
            visibility: { delay: i === active ? 0 : 0.16 } }}
          style={{ pointerEvents: "none" }}
        >
          {face}
        </motion.span>
      ))}
    </span>
  );
}

export type ChannelState = "idle" | "pending" | "done" | "failed";
export function ChannelButton({
  channel,
  state,
  failedLabel,
  onClick,
}: {
  channel: ShareChannel;
  state: ChannelState;
  failedLabel: string;
  onClick: () => void;
}) {
  const busy = state === "pending";
  return (
    <button
      type="button"
      disabled={busy}
      aria-busy={busy || undefined}
      onClick={onClick}
      className={`flex h-8 min-w-0 flex-1 cursor-pointer items-center justify-center rounded-[13px] border border-border-subtle px-1 text-[13px] leading-[1.45] font-medium text-foreground transition-colors focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none ${
        state === "idle" ? "bg-surface hover:bg-surface-muted" : "bg-surface-muted"
      } ${state === "failed" ? DANGER_TEXT : ""}`}
    >
      <FaceStack
        active={state === "failed" ? 1 : 0}
        faces={[
          <>
            <span className="flex size-4 shrink-0 items-center justify-center">
              {busy ? <Spinner /> : channel.icon}
            </span>
            <bdi>{channel.label}</bdi>
          </>,
          <>{failedLabel}</>,
        ]}
      />
    </button>
  );
}

export function PersonButton({
  person,
  selected,
  onToggle,
  avatarRef,
}: {
  person: SharePerson;
  selected: boolean;
  onToggle: () => void;
  avatarRef: (el: HTMLImageElement | null) => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={person.name}
      onClick={onToggle}
      className={`flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-1.5 rounded-[18px] px-0.5 pt-2 pb-1.5 transition-colors focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] ${ACCENT_INK}`}
    >
      <span className="relative block size-10 shrink-0">
        <img
          ref={avatarRef}
          src={person.avatar}
          alt=""
          draggable={false}
          className="size-10 rounded-full object-cover"
        />
        {selected && (
          <>
            <span
              aria-hidden="true"
              className="absolute -inset-[3px] rounded-full border-2 border-[var(--ss-ink)]"
            />
            <span
              aria-hidden="true"
              className={`absolute -end-1 -bottom-0.5 flex size-4 items-center justify-center rounded-full ring-2 ring-surface ${ACCENT_FILL}`}
            >
              <Check size={10} strokeWidth={2.5} />
            </span>
          </>
        )}
      </span>
      <span
        className={`max-w-full truncate text-xs leading-[1.45] ${selected ? "text-foreground" : "text-secondary"}`}
      >
        <bdi>{person.name.split(" ")[0]}</bdi>
      </span>
    </button>
  );
}

export function PersonChip({
  person,
  labels,
  flying,
  chipAvatarRef,
  onRemove,
}: {
  person: SharePerson;
  labels: Required<ShareSheetLabels>;
  flying: boolean;
  chipAvatarRef: (el: HTMLImageElement | null) => void;
  onRemove: () => void;
}) {
  return (
    <motion.span
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={motionTokens.spring.snappy}
      className="flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-surface-muted ps-2 pe-1"
    >
      <img
        ref={chipAvatarRef}
        src={person.avatar}
        alt=""
        draggable={false}
        className="size-6 rounded-full object-cover"
        style={{ opacity: flying ? 0 : 1 }}
      />
      <span className="text-[13px] leading-[1.45] font-medium text-foreground">
        <bdi>{person.name.split(" ")[0]}</bdi>
      </span>
      <button
        type="button"
        aria-label={labels.removePerson(person.name)}
        onClick={onRemove}
        className="flex size-6 cursor-pointer items-center justify-center rounded-full text-secondary transition-colors hover:text-foreground focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none"
      >
        <X size={13} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </motion.span>
  );
}

export function SentFace({
  people,
  heading,
  sub,
  labels,
  doneRef,
  onUndo,
  onDone,
}: {
  people: SharePerson[];
  heading: string;
  sub: string;
  labels: Required<ShareSheetLabels>;
  doneRef: RefObject<HTMLButtonElement | null>;
  onUndo: () => void;
  onDone: () => void;
}) {
  return (
    <div className="flex w-[min(19rem,calc(100vw-2rem))] flex-col items-center p-4">
      <span className="relative flex">
        {people.slice(0, 4).map((person, i) => (
          <img
            key={person.id}
            src={person.avatar}
            alt=""
            draggable={false}
            className={`size-11 rounded-full object-cover ring-2 ring-surface ${i > 0 ? "-ms-3" : ""}`}
          />
        ))}
        <span
          aria-hidden="true"
          className="absolute -end-1.5 -bottom-0.5 flex size-5 items-center justify-center rounded-full bg-[oklch(from_var(--success)_0.52_0.16_150)] text-[var(--control-thumb)] ring-2 ring-surface"
        >
          <Check size={11} strokeWidth={2.5} />
        </span>
      </span>
      <p className="mt-3.5 text-center text-sm leading-[1.45] font-medium text-foreground">
        <bdi>{heading}</bdi>
      </p>
      <p className="mt-1 text-center text-xs leading-[1.45] text-secondary">
        <bdi>{sub}</bdi>
      </p>
      <span className="mt-[18px] flex w-full gap-2">
        <button
          type="button"
          onClick={onUndo}
          className="flex h-[38px] flex-1 cursor-pointer items-center justify-center rounded-[14px] border border-border-subtle bg-surface text-[13px] leading-[1.45] font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none"
        >
          {labels.undo}
        </button>
        <button
          ref={doneRef}
          type="button"
          onClick={onDone}
          className={`flex h-[38px] flex-1 cursor-pointer items-center justify-center rounded-[14px] border border-transparent text-[13px] leading-[1.45] font-medium focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none ${ACCENT_FILL}`}
        >
          {labels.done}
        </button>
      </span>
    </div>
  );
}
