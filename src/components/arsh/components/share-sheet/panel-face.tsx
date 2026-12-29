import { CircleAlert, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { RefObject } from "react";
import { motionTokens } from "../../lib/motion-tokens";
import { AccessGroup } from "./access-group";
import {
  ACCENT_FILL,
  ChannelButton,
  DANGER_TEXT,
  FaceStack,
  PersonButton,
  PersonChip,
  Spinner,
  type ChannelState,
} from "./parts";
import type {
  ShareChannel,
  SharePerson,
  ShareSheetAccess,
  ShareSheetLabels,
} from "./types";

export interface PanelFaceProps {
  title: string;
  link: string;
  people: SharePerson[];
  access: ShareSheetAccess[];
  channels: ShareChannel[];
  accessValue: string;
  accessOpen: boolean;
  picked: SharePerson[];
  channelStates: Record<string, ChannelState>;
  copied: boolean;
  sending: boolean;
  error: string | null;
  warnPick: boolean;
  flyingId: string | null;
  shakeKey: number;
  reduced: boolean;
  labels: Required<ShareSheetLabels>;
  copyRef: RefObject<HTMLButtonElement | null>;
  avatarRefs: RefObject<Map<string, HTMLImageElement>>;
  chipAvatarRefs: RefObject<Map<string, HTMLImageElement>>;
  onClose: () => void;
  onCopy: () => void;
  onToggleAccess: () => void;
  onPickAccess: (value: string) => void;
  onChannel: (channel: ShareChannel) => void;
  onTogglePerson: (person: SharePerson) => void;
  onSend: () => void;
}

export function PanelFace(props: PanelFaceProps) {
  const { labels, picked } = props;
  const countLabel = labels.sendToCount(picked.length);
  const [beforeCount, afterCount] = countLabel.split(String(picked.length));
  const sendFaces = [
    <span key="send" dir="ltr">{labels.send}</span>,
    <span key="count" dir="ltr" className="inline-flex items-baseline gap-1">
      {beforeCount}
      <span className="relative inline-flex h-[1.45em] items-center overflow-hidden">
        <motion.span
          key={picked.length}
          initial={props.reduced ? false : { y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={motionTokens.spring.snappy}
        >
          {picked.length}
        </motion.span>
      </span>
      {afterCount ?? ""}
    </span>,
    <span key="sending" dir="ltr" className="inline-flex items-center gap-2">
      <Spinner />
      {labels.sending}
    </span>,
  ];

  return (
    <div
      role="dialog"
      aria-label={`${labels.share} “${props.title}”`}
      className="flex w-[var(--share-sheet-width,min(24rem,calc(100vw-2rem)))] flex-col gap-3 p-2"
    >
      <div className="mb-1 flex items-center gap-2">
        <p className="min-w-0 flex-1 truncate ps-2 text-sm leading-[1.45] font-medium text-foreground">
          <bdi>
            {labels.share} “{props.title}”
          </bdi>
        </p>
        <button
          type="button"
          aria-label={labels.close}
          onClick={props.onClose}
          className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[13px] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none"
        >
          <X size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>

      <AccessGroup
        link={props.link}
        access={props.access}
        accessValue={props.accessValue}
        accessOpen={props.accessOpen}
        copied={props.copied}
        reduced={props.reduced}
        labels={labels}
        copyRef={props.copyRef}
        onCopy={props.onCopy}
        onToggleAccess={props.onToggleAccess}
        onPickAccess={props.onPickAccess}
      />

      {props.channels.length > 0 && (
        <div className="flex gap-1.5">
          {props.channels.map((channel) => (
            <ChannelButton
              key={channel.id}
              channel={channel}
              state={props.channelStates[channel.id] ?? "idle"}
              failedLabel={labels.failed}
              onClick={() => props.onChannel(channel)}
            />
          ))}
        </div>
      )}

      <div aria-hidden="true" className="mx-2 my-[2px] border-t border-border-subtle" />

      <div>
        <span className="block ps-2 text-xs leading-[1.45] text-muted">{labels.sendTo}</span>
        <motion.div
          key={props.shakeKey}
          animate={props.shakeKey > 0 && !props.reduced ? { x: [0, -6, 5, -3, 2, 0] } : { x: 0 }}
          transition={{ duration: 0.4, ease: motionTokens.ease.standard }}
          className="mt-1.5 flex min-h-9 items-center gap-2 overflow-x-auto"
        >
          {picked.length === 0 ? (
            <span className={`ps-2 text-[13px] leading-[1.45] ${props.warnPick ? DANGER_TEXT : "text-muted"}`}>
              {props.warnPick ? labels.pickSomeone : labels.pickPeople}
            </span>
          ) : (
            <AnimatePresence initial={false}>
              {picked.map((person) => (
                <PersonChip
                  key={person.id}
                  person={person}
                  labels={labels}
                  flying={props.flyingId === person.id}
                  chipAvatarRef={(el) => {
                    if (el) props.chipAvatarRefs.current.set(person.id, el);
                    else props.chipAvatarRefs.current.delete(person.id);
                  }}
                  onRemove={() => props.onTogglePerson(person)}
                />
              ))}
            </AnimatePresence>
          )}
        </motion.div>
        <div className="mt-3 flex gap-1">
          {props.people.map((person) => (
            <PersonButton
              key={person.id}
              person={person}
              selected={picked.some((p) => p.id === person.id)}
              onToggle={() => props.onTogglePerson(person)}
              avatarRef={(el) => {
                if (el) props.avatarRefs.current.set(person.id, el);
                else props.avatarRefs.current.delete(person.id);
              }}
            />
          ))}
        </div>
      </div>

      {props.error && (
        <p role="alert" className={`flex items-center gap-1.5 ps-2 text-[13px] leading-[1.45] ${DANGER_TEXT}`}>
          <CircleAlert size={14} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
          {props.error}
        </p>
      )}

      <button
        type="button"
        disabled={props.sending}
        aria-busy={props.sending || undefined}
        onClick={props.onSend}
        className={`flex h-11 w-full cursor-pointer items-center justify-center rounded-[14px] border border-transparent text-[13px] leading-[1.45] font-medium focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none ${ACCENT_FILL}`}
      >
        <FaceStack active={props.sending ? 2 : picked.length > 0 ? 1 : 0} faces={sendFaces} />
      </button>
    </div>
  );
}
