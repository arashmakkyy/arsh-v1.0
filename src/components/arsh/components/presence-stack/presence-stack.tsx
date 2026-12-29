import * as Popover from "@radix-ui/react-popover";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  useEffect, useLayoutEffect, useMemo, useRef, useState,
  type CSSProperties, type KeyboardEvent, type PointerEvent,
} from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { Face, metricsFor } from "./face";
import { CounterChip, HoverLabel, MORPH } from "./label";
import { RosterList } from "./roster";
import { DEFAULT_LABELS, statusText, type PresencePerson, type PresenceStackLabels } from "./types";

export type { PresencePerson, PresenceStackLabels, PresenceStatus } from "./types";

export interface PresenceStackProps {
  people: readonly PresencePerson[];
  max?: number;
  size?: "sm" | "md" | "lg";
  align?: "start" | "end";
  selfId?: string;
  label?: string;
  heading?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onPersonSelect?: (person: PresencePerson) => void;
  announce?: boolean;
  labels?: Partial<PresenceStackLabels>;
  className?: string;
  style?: CSSProperties;
}

export function PresenceStack(props: PresenceStackProps) {
  const {
    people, max = 4, size = "md", align = "start", selfId, label = "People here now",
    heading = "Here now", open, defaultOpen = false, onOpenChange, onPersonSelect,
    announce = true, labels: labelOverrides, className, style,
  } = props;
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...labelOverrides }), [labelOverrides]);
  const metrics = metricsFor(size);
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLButtonElement>(null);
  const [dirSign, setDirSign] = useState(1);
  const [active, setActive] = useState<number | null>(null);
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [announcement, setAnnouncement] = useState("");
  const prevPeople = useRef<readonly PresencePerson[] | null>(null);
  const isOpen = open ?? internalOpen;

  const visible = people.slice(0, max);
  const overflow = Math.max(0, people.length - max);
  const slots = visible.length + (overflow > 0 ? 1 : 0);
  const reserved = max * metrics.step + metrics.size;
  const contentWidth = slots > 0 ? (slots - 1) * metrics.step + metrics.size : 0;
  const offset = align === "end" ? reserved - contentWidth : 0;
  const slotX = (index: number) => dirSign * (offset + index * metrics.step);

  useLayoutEffect(() => {
    if (rootRef.current) {
      setDirSign(getComputedStyle(rootRef.current).direction === "rtl" ? -1 : 1);
    }
  }, []);

  useEffect(() => {
    const prev = prevPeople.current;
    prevPeople.current = people;
    if (!announce || !prev) return;
    const prevSet = new Set(prev.map((p) => p.id));
    const nextSet = new Set(people.map((p) => p.id));
    const joined = people.find((p) => !prevSet.has(p.id));
    const left = prev.find((p) => !nextSet.has(p.id));
    if (joined) setAnnouncement(`${joined.name} ${labels.joined}`);
    else if (left) setAnnouncement(`${left.name} ${labels.left}`);
  }, [people, announce, labels]);

  const handleOpenChange = (next: boolean) => {
    setInternalOpen(next);
    onOpenChange?.(next);
  };

  const activePerson = active !== null && active < visible.length ? visible[active] : undefined;
  const labelTitle =
    active === null
      ? ""
      : activePerson
        ? `${activePerson.name}${activePerson.id === selfId ? ` ${labels.you}` : ""}`
        : `${overflow} ${labels.more}`;
  const labelDetail =
    active === null ? "" : activePerson ? statusText(activePerson, labels) : labels.showEveryone;
  const labelCenter =
    active === null
      ? 0
      : dirSign > 0
        ? offset + active * metrics.step + metrics.size / 2
        : reserved - offset - active * metrics.step - metrics.size / 2;

  const slotFromPointer = (event: PointerEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const physical = event.clientX - rect.left;
    const inline = dirSign > 0 ? physical : rect.width - physical;
    const index = Math.round((inline - offset - metrics.size / 2) / metrics.step);
    return Math.min(slots - 1, Math.max(0, index));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const forward = dirSign > 0 ? "ArrowRight" : "ArrowLeft";
    const backward = dirSign > 0 ? "ArrowLeft" : "ArrowRight";
    if (event.key === forward || event.key === backward) {
      event.preventDefault();
      const delta = event.key === forward ? 1 : -1;
      setActive((current) =>
        Math.min(slots - 1, Math.max(0, (current ?? (delta > 0 ? -1 : slots)) + delta)),
      );
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setActive(event.key === "Home" ? 0 : slots - 1);
    }
  };

  return (
    <Popover.Root open={isOpen} onOpenChange={handleOpenChange}>
      <Popover.Trigger asChild>
        <button
          ref={rootRef}
          type="button"
          aria-label={`${label}, ${people.length} ${people.length === 1 ? labels.person : labels.people}`}
          className={`relative block shrink-0 cursor-pointer rounded-full outline-none focus-visible:shadow-[var(--focus-ring)] ${className ?? ""}`}
          style={{ width: reserved, height: metrics.size, ...style }}
          onPointerMove={(event) => {
            if (event.pointerType === "mouse" && slots > 0) setActive(slotFromPointer(event));
          }}
          onPointerLeave={() => setActive(null)}
          onFocus={(event) => {
            if (event.currentTarget.matches(":focus-visible") && slots > 0) setActive(0);
          }}
          onBlur={() => setActive(null)}
          onKeyDown={onKeyDown}
        >
          <AnimatePresence initial={false}>
            {visible.map((person, index) => (
              <motion.span
                key={person.id}
                className="absolute top-0 block"
                style={{ insetInlineStart: 0, zIndex: active === index ? slots + 1 : slots - index }}
                initial={
                  reduced
                    ? { opacity: 0, x: slotX(index) }
                    : { opacity: 0, scale: 0.4, x: slotX(index) }
                }
                animate={{ opacity: 1, scale: 1, x: slotX(index) }}
                exit={
                  reduced
                    ? { opacity: 0, transition: { duration: 0.12 } }
                    : {
                        opacity: 0,
                        scale: 0.4,
                        transition: { duration: 0.16, ease: motionTokens.ease.exit },
                      }
                }
                transition={pickTransition(reduced, {
                  x: motionTokens.spring.smooth,
                  scale: MORPH,
                  opacity: { duration: 0.18 },
                })}
              >
                <Face person={person} metrics={metrics} lifted={active === index} dirSign={dirSign} />
              </motion.span>
            ))}
            {overflow > 0 ? (
              <CounterChip
                key="overflow"
                overflow={overflow}
                metrics={metrics}
                dirSign={dirSign}
                x={slotX(visible.length)}
                zIndex={1}
              />
            ) : null}
          </AnimatePresence>
          <AnimatePresence>
            {active !== null && slots > 0 ? (
              <HoverLabel
                key="label"
                title={labelTitle}
                detail={labelDetail}
                center={labelCenter}
                reserved={reserved}
                dirSign={dirSign}
              />
            ) : null}
          </AnimatePresence>
          <span role="status" aria-live="polite" className="sr-only">
            {announcement}
          </span>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align={align === "end" ? "end" : "start"}
          sideOffset={10}
          collisionPadding={12}
          aria-label={heading}
          className="z-50 w-[288px] rounded-[20px] border border-border bg-surface p-1.5 text-foreground shadow-[0_16px_36px_-10px_rgb(0_0_0/0.16),0_2px_6px_-2px_rgb(0_0_0/0.05)] outline-none"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            rootRef.current?.focus();
          }}
        >
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={pickTransition(reduced, motionTokens.spring.responsive)}
            style={{
              transformOrigin: `top ${(align === "end") === dirSign > 0 ? "right" : "left"}`,
            }}
          >
            <RosterList
              people={people}
              selfId={selfId}
              heading={heading}
              labels={labels}
              metrics={metrics}
              onSelect={
                onPersonSelect
                  ? (person) => {
                      onPersonSelect(person);
                      handleOpenChange(false);
                    }
                  : undefined
              }
            />
          </motion.div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
