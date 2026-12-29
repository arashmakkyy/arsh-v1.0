import { motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { Dial } from "./dial";
import { Swap, Switch, TileIcon } from "./shared";
import {
  clamp,
  type ControlCenterPerson,
  type FocusMode,
  type FocusSession,
  type NotificationChannel,
} from "./types";

export function DetailShell({ layoutId, title, icon, onClose, children }: {
  layoutId: string;
  title: string;
  icon: ReactNode;
  onClose: () => void;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      layoutId={layoutId}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      transition={pickTransition(reduced, motionTokens.spring.gentle)}
      className="absolute inset-[9px] z-20 flex flex-col overflow-hidden rounded-[22px] bg-[color-mix(in_oklab,var(--foreground)_3%,var(--surface))]"
    >
      <div className="flex h-[52px] shrink-0 items-center gap-3 ps-3.5 pe-3 pt-3 pb-1">
        <TileIcon on swapKey={title}>{icon}</TileIcon>
        <h3 className="flex-1 truncate text-[13px] leading-[14px] font-medium text-foreground">
          {title}
        </h3>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-surface text-foreground shadow-[var(--shadow-resting)] outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reduced ? 0 : 0.08, duration: motionTokens.duration.standard }}
        className="flex min-h-0 flex-1 flex-col gap-2.5 px-3.5 pt-2 pb-3.5"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

interface FocusDetailProps {
  modes: FocusMode[];
  session: FocusSession | null;
  formatTime: (date: Date) => string;
  onStart: (mode: string, minutes: number) => void;
  onEnd: () => void;
  onClose: () => void;
}

export function FocusDetail({ modes, session, formatTime, onStart, onEnd, onClose }: FocusDetailProps) {
  const reduced = useReducedMotion();
  const initialMode = modes.find((m) => m.id === session?.mode) ?? modes[0];
  const [modeId, setModeId] = useState(initialMode?.id ?? "");
  const [minutes, setMinutes] = useState(session?.minutes ?? initialMode?.defaultMinutes ?? 30);
  const mode = modes.find((m) => m.id === modeId) ?? modes[0];
  const until = new Date(Date.now() + minutes * 60000);
  const untilText = `Until ${formatTime(until)}`;

  const pickMode = (next: FocusMode) => {
    setModeId(next.id);
    setMinutes(clamp(next.defaultMinutes, 5, 120));
  };

  return (
    <>
      <div
        role="radiogroup"
        aria-label="Mode"
        className="flex h-9 shrink-0 rounded-full bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)] p-[3px]"
      >
        {modes.map((m) => {
          const selected = m.id === mode?.id;
          return (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => pickMode(m)}
              className={`relative flex-1 cursor-pointer rounded-full px-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${
                selected ? "text-accent" : "text-secondary"
              }`}
            >
              {selected && (
                <motion.span
                  layoutId="control-center-mode-highlight"
                  aria-hidden
                  className="absolute inset-0 rounded-full bg-[color-mix(in_oklab,var(--accent)_8%,var(--surface))]"
                  transition={pickTransition(reduced, motionTokens.spring.responsive)}
                />
              )}
              <span className="relative">{m.label}</span>
            </button>
          );
        })}
      </div>
      <p className="flex h-[17px] shrink-0 items-center justify-center text-xs text-secondary">
        <Swap swapKey={mode?.description ?? ""}>{mode?.description}</Swap>
      </p>
      <Dial minutes={minutes} untilText={untilText} onChange={setMinutes} />
      <div className="mt-auto flex shrink-0 gap-2">
        {session ? (
          <>
            <button
              type="button"
              onClick={() => { onEnd(); onClose(); }}
              className="h-[38px] flex-1 cursor-pointer rounded-[14px] bg-surface px-4 text-[13px] font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              End
            </button>
            <button
              type="button"
              onClick={() => { if (mode) onStart(mode.id, minutes); onClose(); }}
              className="h-[38px] flex-1 cursor-pointer rounded-[14px] bg-accent px-4 text-[13px] font-medium text-control-thumb outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              Update
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => { if (mode) onStart(mode.id, minutes); onClose(); }}
            className="h-[38px] flex-1 cursor-pointer rounded-[14px] bg-accent px-4 text-[13px] font-medium text-control-thumb outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            Start session
          </button>
        )}
      </div>
    </>
  );
}

interface ChannelsDetailProps {
  channels: NotificationChannel[];
  values: Record<string, boolean>;
  master: boolean;
  people: ControlCenterPerson[];
  onToggleMaster: () => void;
  onToggleChannel: (id: string) => void;
}

function Row({ label, description, checked, onToggle }: {
  label: string;
  description?: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex h-[50px] items-center gap-3 py-[7px]">
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[13px] leading-[19px] text-foreground">{label}</span>
        {description && (
          <span className="truncate text-xs leading-[17px] text-secondary">{description}</span>
        )}
      </span>
      <Switch checked={checked} label={label} onToggle={onToggle} />
    </div>
  );
}

export function ChannelsDetail({ channels, values, master, people, onToggleMaster, onToggleChannel }: ChannelsDetailProps) {
  return (
    <>
      <Row
        label="All notifications"
        description="Delivered as they arrive"
        checked={master}
        onToggle={onToggleMaster}
      />
      <div
        className={`border-t border-border pt-1 transition-opacity duration-200 ${master ? "" : "opacity-45"}`}
      >
        {channels.map((channel) => (
          <Row
            key={channel.id}
            label={channel.label}
            description={channel.description}
            checked={!!values[channel.id]}
            onToggle={() => onToggleChannel(channel.id)}
          />
        ))}
      </div>
      {people.length > 0 && (
        <div className="mt-auto flex items-center gap-2.5 border-t border-border pt-2.5">
          <span className="flex shrink-0">
            {people.map((person, i) => (
              <img
                key={person.id}
                src={person.avatar}
                alt=""
                className={`size-7 rounded-full object-cover ring-2 ring-[color-mix(in_oklab,var(--foreground)_3%,var(--surface))] ${i > 0 ? "-ms-2" : ""}`}
              />
            ))}
          </span>
          <span className="text-xs leading-[17px] text-secondary">
            {people.map((p) => p.name).join(", ")} can reach you during focus
          </span>
        </div>
      )}
    </>
  );
}
