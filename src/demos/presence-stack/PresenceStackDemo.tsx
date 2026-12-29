import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Pause, Play, RotateCcw, UserMinus, UserPlus } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PresenceStack } from "../../components/arsh/components/presence-stack";
import { INITIAL_PEOPLE, POOL, SELF_ID, type DemoPerson } from "./people";

function RollingText({ text, height }: { text: string; height: number }) {
  const reduced = useReducedMotion();
  return (
    <span className="relative block overflow-hidden" style={{ height }}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={text}
          className="block whitespace-nowrap"
          initial={reduced ? { opacity: 0 } : { y: height * 0.7, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { y: height * -0.7, opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function ControlButton({
  icon,
  label,
  onClick,
  disabled,
  pressed,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  pressed?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      className={`flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-[13px] border px-3 text-[13px] font-medium text-foreground transition-colors disabled:cursor-default disabled:opacity-45 @max-[560px]:h-11 ${
        pressed
          ? "border-border-strong bg-surface-muted"
          : "border-border-subtle bg-surface hover:bg-surface-muted"
      }`}
    >
      {icon}
      <RollingText text={label} height={19} />
    </button>
  );
}

export function PresenceStackDemo() {
  const [people, setPeople] = useState<DemoPerson[]>(INITIAL_PEOPLE);
  const [paused, setPaused] = useState(false);
  const peopleRef = useRef(people);
  peopleRef.current = people;

  const join = () => {
    setPeople((current) => {
      const available = POOL.filter((p) => !current.some((c) => c.id === p.id));
      const next = available[Math.floor(Math.random() * available.length)];
      if (!next) return current;
      return [current[0] as DemoPerson, next, ...current.slice(1)];
    });
  };

  const leave = () => {
    setPeople((current) => {
      const others = current.filter((p) => p.id !== SELF_ID);
      const gone = others[Math.floor(Math.random() * others.length)];
      if (!gone) return current;
      return current.filter((p) => p.id !== gone.id);
    });
  };

  const cycleStatus = () => {
    setPeople((current) => {
      const others = current.filter((p) => p.id !== SELF_ID);
      const target = others[Math.floor(Math.random() * others.length)];
      if (!target) return current;
      const order = ["active", "typing", "idle"] as const;
      const next = order[(order.indexOf(target.status ?? "active") + 1) % order.length];
      return current.map((p) =>
        p.id === target.id
          ? { ...p, status: next, detail: next === "idle" ? "Away for a few minutes" : p.section }
          : p,
      );
    });
  };

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      const roll = Math.random();
      const count = peopleRef.current.length;
      if (roll < 0.42 && count < INITIAL_PEOPLE.length + POOL.length) join();
      else if (roll < 0.68 && count > 2) leave();
      else cycleStatus();
    }, 2800);
    return () => clearInterval(timer);
    // join/leave/cycleStatus read state through functional updates only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  const others = people.length - 1;
  const subtitle =
    others === 0 ? "Only you" : others === 1 ? "You and 1 other" : `You and ${others} others`;
  const poolLeft = POOL.some((p) => !people.some((c) => c.id === p.id));

  return (
    <div className="@container grid min-h-full w-full place-items-center bg-[color-mix(in_oklab,var(--foreground)_1%,var(--surface))] p-6 text-foreground @max-[560px]:p-4">
      <div className="w-full max-w-[640px]">
        <div className="flex items-center justify-between gap-4 rounded-3xl border border-border bg-surface py-4 ps-6 pe-4 @max-[560px]:flex-col @max-[560px]:items-center @max-[560px]:gap-3 @max-[560px]:border-transparent @max-[560px]:bg-transparent @max-[560px]:p-3">
          <div className="min-w-0 @max-[560px]:text-center">
            <span className="block text-sm leading-[1.45] font-medium">
              <bdi dir="ltr">Q3 launch plan</bdi>
            </span>
            <span className="mt-0.5 block text-[13px] leading-[1.45] text-secondary">
              <RollingText text={subtitle} height={32} />
            </span>
          </div>
          <div className="flex min-h-11 items-center @max-[560px]:justify-center">
            <PresenceStack people={people} selfId={SELF_ID} align="end" onPersonSelect={() => {}} />
          </div>
        </div>
        <div
          role="group"
          aria-label="Simulate people"
          className="mt-4 grid grid-cols-4 gap-2 @max-[560px]:grid-cols-2"
        >
          <ControlButton
            icon={<UserPlus size={16} strokeWidth={1.5} />}
            label="Join"
            onClick={join}
            disabled={!poolLeft}
          />
          <ControlButton
            icon={<UserMinus size={16} strokeWidth={1.5} />}
            label="Leave"
            onClick={leave}
            disabled={people.length <= 1}
          />
          <ControlButton
            icon={<RotateCcw size={16} strokeWidth={1.5} />}
            label="Status"
            onClick={cycleStatus}
            disabled={people.length <= 1}
          />
          <ControlButton
            icon={
              paused ? (
                <Play size={16} strokeWidth={1.5} />
              ) : (
                <Pause size={16} strokeWidth={1.5} />
              )
            }
            label={paused ? "Play" : "Pause"}
            onClick={() => setPaused((p) => !p)}
            pressed={paused}
          />
        </div>
      </div>
    </div>
  );
}
