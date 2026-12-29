import { motion } from "motion/react";
import { Moon, Sun } from "lucide-react";
import { Roll } from "./dial";
import { clockParts, diffLabel, isAtWork, isDaytime, utcLabel } from "./math";
import type { TimeDialCity, TimeDialLabels } from "./types";

export function CityRows({ cities, home, snapped, working, hourCycle, labels, onHome }: {
  cities: TimeDialCity[]; home: TimeDialCity; snapped: number;
  working: [number, number]; hourCycle: 12 | 24; labels: TimeDialLabels;
  onHome: (id: string) => void;
}) {
  const homeDay = Math.floor((snapped + home.offset) / 1440);
  return (
    <div className="flex w-full min-w-0 flex-1 flex-col gap-[2px]">
      {cities.map((city) => {
        const local = snapped + city.offset;
        const isHome = city.id === home.id;
        const atWork = isAtWork(local, working);
        const day = isDaytime(local);
        const parts = clockParts(local, hourCycle);
        const dayDiff = Math.floor(local / 1440) - homeDay;
        const meta = isHome
          ? `${labels.home ?? "Home"} · ${utcLabel(city.offset)}`
          : `${utcLabel(city.offset)} · ${diffLabel(city.offset - home.offset)}`;
        const Icon = day ? Sun : Moon;
        return (
          <button
            key={city.id}
            type="button"
            aria-pressed={isHome}
            onClick={() => onHome(city.id)}
            className="group relative flex h-14 w-full items-center gap-3 rounded-[14px] py-1.5 pe-3 ps-4 text-start outline-none transition-colors focus-visible:ring-2 focus-visible:ring-(--accent) @max-[360px]:h-16 @max-[360px]:gap-1 @max-[360px]:px-2"
          >
            {isHome && (
              <motion.span
                layoutId="time-dial-home-highlight"
                transition={{ type: "spring", stiffness: 420, damping: 36, mass: 0.95 }}
                className="absolute inset-0 rounded-[14px]"
                style={{ backgroundColor: "color-mix(in oklab, var(--accent) 8%, var(--surface))" }}
              />
            )}
            <span
              className={`relative flex w-5 shrink-0 justify-center @max-[360px]:w-4 ${atWork ? "text-(--tone-green)" : "text-muted"}`}
            >
              <Icon strokeWidth={1.5} className="size-4" />
            </span>
            <span className="relative min-w-0 flex-1">
              <span
                className="block truncate text-[13px] font-medium leading-[1.3]"
                style={isHome ? { color: "light-dark(var(--accent), oklch(from var(--accent) 0.72 c h))" } : undefined}
              >
                <bdi dir="ltr">{city.name}</bdi>
              </span>
              <span className="block truncate text-xs font-normal leading-[1.35] text-muted">
                <bdi dir="ltr">{meta}</bdi>
              </span>
            </span>
            {dayDiff !== 0 && (
              <span className="relative shrink-0 rounded-full bg-surface-muted px-2 py-0.5 text-xs font-medium leading-[1.35] text-secondary">
                <bdi dir="ltr">{labels.dayChip ? labels.dayChip(dayDiff) : `${dayDiff > 0 ? "+" : "−"}${Math.abs(dayDiff)} day`}</bdi>
              </span>
            )}
            <span dir="ltr" className="relative flex shrink-0 items-baseline text-sm font-medium leading-[1.3] text-foreground">
              <Roll value={parts.hour} />
              <span>:</span>
              <Roll value={parts.minute} />
              {parts.meridiem && (
                <span className="ms-1 text-[8.7px] font-medium text-secondary">
                  <Roll value={parts.meridiem} />
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
