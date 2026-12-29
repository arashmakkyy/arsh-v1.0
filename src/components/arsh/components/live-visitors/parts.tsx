import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Flag } from "./flags";
import { RollingNumber } from "./rolling";
import {
  COUNTRY_NAMES,
  relativeTime,
  type LivePage,
  type LiveVisitorEvent,
} from "./types";

export const ROW_H = 36;

const STATE_STYLES: Record<string, string> = {
  Live: "text-[oklch(from_var(--tone-green)_calc(0.52_+_max(l_-_0.52,0)_*_0.96)_calc(c_*_1.35)_calc(h_-_12))] border-[color-mix(in_oklab,var(--tone-green)_32%,transparent)] bg-[color-mix(in_oklab,var(--tone-green)_10%,var(--surface))]",
  Paused:
    "text-secondary border-border bg-surface-muted",
  Connecting:
    "text-[oklch(from_var(--tone-sky)_calc(0.52_+_max(l_-_0.52,0)_*_0.96)_calc(c_*_1.6)_calc(h_+_14))] border-[color-mix(in_oklab,var(--tone-sky)_32%,transparent)] bg-[color-mix(in_oklab,var(--tone-sky)_10%,var(--surface))]",
  Reconnecting:
    "text-[oklch(from_var(--tone-amber)_calc(0.55_+_max(l_-_0.55,0)_*_0.9)_calc(c_*_1.2)_h)] border-[color-mix(in_oklab,var(--tone-amber)_36%,transparent)] bg-[color-mix(in_oklab,var(--tone-amber)_12%,var(--surface))]",
};

export function StateBadge({ state }: { state: string }) {
  const reduced = useReducedMotion();
  const states = ["Live", "Paused", "Connecting", "Reconnecting"];
  return (
    <span className="relative inline-flex h-[22px] min-w-24 items-start">
      {states.map((name) => (
        <motion.span
          key={name}
          aria-hidden={name !== state}
          className={`absolute start-0 top-0 inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-[2px] text-xs font-medium leading-4 ${STATE_STYLES[name]}`}
          initial={false}
          animate={{ opacity: name === state ? 1 : 0 }}
          transition={{ duration: reduced ? 0 : name === state ? 0.16 : 0.1 }}
        >
          {name === "Live" && state === "Live" && !reduced ? (
            <motion.span
              className="sr-only"
              animate={{ opacity: [1, 0.4, 1] }}
              transition={{ duration: 1.6, repeat: Infinity }}
            />
          ) : null}
          {name}
        </motion.span>
      ))}
      <span className="invisible inline-flex px-2 py-[2px] text-xs font-medium leading-4">
        Reconnecting
      </span>
    </span>
  );
}

export function PanelHead({ title, meta }: { title: string; meta: string }) {
  return (
    <div className="flex h-5 items-start justify-between gap-3 px-2.5">
      <h3 className="font-display text-[13px] font-medium leading-[14.3px] text-foreground">
        {title}
      </h3>
      <span className="text-xs leading-4 text-muted">{meta}</span>
    </div>
  );
}

export function PageRows({
  pages,
  max,
  connecting,
}: {
  pages: LivePage[];
  max: number;
  connecting: boolean;
}) {
  const reduced = useReducedMotion();
  const sorted = [...pages].sort((a, b) => b.visitors - a.visitors);
  const shown = sorted.slice(0, max + 1);
  const peak = Math.max(1, ...sorted.map((page) => page.visitors));
  return (
    <ol
      aria-label={`Top ${max} pages by visitors`}
      className="relative mt-2 overflow-hidden"
      style={{ height: max * ROW_H - 4 }}
    >
      {connecting
        ? Array.from({ length: max }).map((_, index) => (
            <li
              key={index}
              aria-hidden="true"
              className="absolute inset-x-0 flex h-8 items-center px-2.5"
              style={{ transform: `translateY(${index * ROW_H}px)` }}
            >
              <span className="h-3.5 rounded bg-surface-muted" style={{ width: `${72 - index * 14}%` }} />
            </li>
          ))
        : shown.map((page, index) => (
            <motion.li
              key={page.path}
              className="absolute inset-x-0 flex h-8 items-center gap-2.5 rounded-lg px-2.5"
              initial={false}
              animate={{
                y: index * ROW_H,
                opacity: index < max ? 1 : 0,
              }}
              transition={{ duration: reduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.span
                aria-hidden="true"
                className="absolute inset-y-0 start-0 rounded-lg"
                style={{
                  background:
                    "color-mix(in oklab, var(--accent) 12%, transparent)",
                }}
                initial={false}
                animate={{ width: `${(page.visitors / peak) * 100}%` }}
                transition={{ duration: reduced ? 0 : 0.36, ease: [0.22, 1, 0.36, 1] }}
              />
              <span className="relative min-w-0 flex-1 truncate text-[13px] leading-5 text-foreground">
                <bdi dir="ltr">{page.path}</bdi>
              </span>
              <span className="relative text-[13px] leading-5 text-secondary">
                <span className="sr-only">{page.visitors} visitors</span>
                <RollingNumber value={page.visitors} height={20} />
              </span>
            </motion.li>
          ))}
    </ol>
  );
}

export function EventRows({
  events,
  max,
  now,
  connecting,
}: {
  events: LiveVisitorEvent[];
  max: number;
  now: number;
  connecting: boolean;
}) {
  const reduced = useReducedMotion();
  return (
    <ol
      aria-label="Recent signups and upgrades"
      className="relative mt-2 overflow-hidden"
      style={{ height: max * ROW_H - 4 }}
    >
      {connecting ? (
        Array.from({ length: max }).map((_, index) => (
          <li
            key={index}
            aria-hidden="true"
            className="absolute inset-x-0 flex h-8 items-center gap-2.5 px-2.5"
            style={{ transform: `translateY(${index * ROW_H}px)` }}
          >
            <span className="h-3 w-4 flex-none rounded-[2px] bg-surface-muted" />
            <span className="h-3.5 rounded bg-surface-muted" style={{ width: `${64 - index * 10}%` }} />
          </li>
        ))
      ) : (
        <AnimatePresence initial={false}>
          {events.slice(0, max + 1).map((event, index) => {
            const time = relativeTime(event.at, now);
            const country = COUNTRY_NAMES[event.country.toUpperCase()] ?? event.country;
            return (
              <motion.li
                key={event.id}
                className="absolute inset-x-0 flex h-8 items-center gap-2.5 rounded-lg px-2.5"
                initial={{ y: -ROW_H, opacity: 0 }}
                animate={{ y: index * ROW_H, opacity: index < max ? 1 : 0 }}
                exit={{ y: (max) * ROW_H, opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="sr-only">
                  {event.label}, {event.city}, {country}, {time.long}
                </span>
                <span aria-hidden="true" className="flex min-w-0 flex-1 items-center gap-2.5">
                  <Flag country={event.country} custom={event.flag} />
                  <span className="flex min-w-0 items-baseline gap-1.5 text-[13px] leading-5">
                    <span className="whitespace-nowrap text-foreground">
                      <bdi>{event.label}</bdi>
                    </span>
                    <span className="truncate text-muted">
                      <bdi>{event.city}</bdi>
                    </span>
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="w-7 flex-none text-end text-xs leading-4 text-muted tabular-nums"
                >
                  {time.short}
                </span>
              </motion.li>
            );
          })}
        </AnimatePresence>
      )}
    </ol>
  );
}
