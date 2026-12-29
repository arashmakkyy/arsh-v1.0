import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { AvatarDisc, StatusMark, TypingDots, type FaceMetrics } from "./face";
import { detailText, type PresencePerson, type PresenceStackLabels } from "./types";

function RosterRow({
  person,
  self,
  labels,
  avatar,
  dot,
  onSelect,
}: {
  person: PresencePerson;
  self: boolean;
  labels: PresenceStackLabels;
  avatar: number;
  dot: number;
  onSelect?: (person: PresencePerson) => void;
}) {
  const reduced = useReducedMotion();
  const detail = detailText(person, labels);
  const inner = (
    <>
      <span className="relative block shrink-0" style={{ width: avatar, height: avatar }}>
        <AvatarDisc person={person} diameter={avatar} />
        <StatusMark person={person} dot={dot} />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-[13px] leading-[1.45] font-medium text-foreground">
          <bdi dir="ltr">{person.name}</bdi>
          {self ? <span className="ms-1 font-normal text-secondary">{labels.you}</span> : null}
        </span>
        <span className="relative block h-[17.4px] overflow-hidden text-xs leading-[1.45] text-secondary">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={detail + (person.status ?? "")}
              className="flex items-center gap-1.5 whitespace-nowrap"
              initial={reduced ? { opacity: 0 } : { y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { y: -10, opacity: 0 }}
              transition={pickTransition(reduced, {
                duration: 0.22,
                ease: motionTokens.ease.standard,
              })}
            >
              {person.status === "typing" ? (
                <span className="text-[color-mix(in_oklab,var(--foreground)_62%,var(--surface))]">
                  <TypingDots />
                </span>
              ) : null}
              <bdi dir="ltr">{detail}</bdi>
            </motion.span>
          </AnimatePresence>
        </span>
      </span>
    </>
  );
  const cls = "flex w-full items-center gap-2.5 rounded-[14px] px-2.5 py-2 text-start";
  return onSelect ? (
    <button
      type="button"
      className={`${cls} cursor-pointer transition-colors hover:bg-surface-muted focus-visible:bg-surface-muted focus-visible:outline-none`}
      aria-label={`${person.name}${self ? ` ${labels.you}` : ""}, ${detail}`}
      onClick={() => onSelect(person)}
    >
      {inner}
    </button>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

export function RosterList({
  people,
  selfId,
  heading,
  labels,
  metrics,
  onSelect,
}: {
  people: readonly PresencePerson[];
  selfId?: string;
  heading: string;
  labels: PresenceStackLabels;
  metrics: FaceMetrics;
  onSelect?: (person: PresencePerson) => void;
}) {
  const reduced = useReducedMotion();
  const avatar = Math.max(28, metrics.size - 4);
  return (
    <div>
      <div className="flex items-center justify-between px-3 pt-2 pb-1.5">
        <span className="text-[13px] leading-[1.45] font-medium text-foreground">{heading}</span>
        <span
          className="relative block h-[18.85px] min-w-2 overflow-hidden text-end text-[13px] leading-[1.45] text-secondary"
          aria-label={`${people.length} ${people.length === 1 ? labels.person : labels.people}`}
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={people.length}
              aria-hidden="true"
              className="block"
              initial={reduced ? { opacity: 0 } : { y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { y: -12, opacity: 0 }}
              transition={pickTransition(reduced, {
                duration: 0.22,
                ease: motionTokens.ease.standard,
              })}
            >
              {people.length}
            </motion.span>
          </AnimatePresence>
        </span>
      </div>
      <ul className="max-h-[316px] overflow-y-auto overscroll-contain">
        <AnimatePresence initial={false}>
          {people.map((person) => (
            <motion.li
              key={person.id}
              layout={!reduced}
              initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={pickTransition(reduced, motionTokens.spring.smooth)}
              className="overflow-hidden"
            >
              <RosterRow
                person={person}
                self={person.id === selfId}
                labels={labels}
                avatar={avatar}
                dot={Math.max(8, Math.round(metrics.dot * 0.9))}
                onSelect={onSelect}
              />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
