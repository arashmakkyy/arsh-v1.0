import { AnimatePresence, motion, useTransform, type MotionValue } from "motion/react";
import { Moon, Sun } from "lucide-react";
import { angleOf, clockParts, isAtWork, isDaytime, mod, polar, sectorPath, WEEKDAYS } from "./math";
import type { TimeDialCity } from "./types";

const C = 128;
const HOME_R = 90.4;
const TRACK_R = [75.1, 65.7, 56.3, 46.9];
const ACCENT = "light-dark(var(--accent), oklch(from var(--accent) 0.63 c h))";

export function Roll({ value, className }: { value: string; className?: string }) {
  return (
    <span className={`relative inline-flex overflow-hidden ${className ?? ""}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "55%", opacity: 0, filter: "blur(3px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-55%", opacity: 0, filter: "blur(3px)" }}
          transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.9 }}
          className="inline-block tabular-nums"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Bead({ city, radius, home, snapped, disp, working }: {
  city: TimeDialCity; radius: number; home: boolean; snapped: number;
  disp: MotionValue<number>; working: [number, number];
}) {
  const left = useTransform(disp, (v) => `${50 + (radius / 2.56) * Math.sin((angleOf(v + city.offset) * Math.PI) / 180)}%`);
  const top = useTransform(disp, (v) => `${50 - (radius / 2.56) * Math.cos((angleOf(v + city.offset) * Math.PI) / 180)}%`);
  const codeLeft = useTransform(disp, (v) => `${50 + ((radius - 12) / 2.56) * Math.sin((angleOf(v + city.offset) * Math.PI) / 180)}%`);
  const codeTop = useTransform(disp, (v) => `${50 - ((radius - 12) / 2.56) * Math.cos((angleOf(v + city.offset) * Math.PI) / 180)}%`);
  const local = snapped + city.offset;
  const atWork = isAtWork(local, working);
  const day = isDaytime(local);
  return (
    <>
      <motion.span
        aria-hidden
        style={{ left: codeLeft, top: codeTop, x: "-50%", y: "-50%", fontSize: "3.4cqw" }}
        animate={{ opacity: home ? 0 : 1 }}
        className="pointer-events-none absolute z-10 font-medium tracking-[0.04em] text-secondary"
      >
        <bdi dir="ltr">{city.code}</bdi>
      </motion.span>
      <motion.span
        aria-hidden
        style={{ left, top, x: "-50%", y: "-50%" }}
        animate={{
          width: home ? "10.5%" : "3.16%",
          height: home ? "10.5%" : "3.16%",
          backgroundColor: home ? ACCENT : atWork ? "var(--tone-green)" : "var(--surface)",
          borderColor: home || atWork ? "transparent" : "var(--border-strong)",
          boxShadow: home ? "0 6px 16px -6px color-mix(in oklab, var(--accent) 55%, transparent)" : "none",
        }}
        transition={{ type: "spring", stiffness: 360, damping: 30, mass: 0.95 }}
        className="pointer-events-none absolute z-20 flex items-center justify-center rounded-full border-[1.5px]"
      >
        <AnimatePresence initial={false}>
          {home && (
            <motion.span
              key={day ? "sun" : "moon"}
              initial={{ opacity: 0, rotate: -40, scale: 0.7 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 40, scale: 0.7 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="flex text-(--control-thumb)"
            >
              {day ? <Sun strokeWidth={1.5} className="size-[4.9cqw]" /> : <Moon strokeWidth={1.5} className="size-[4.9cqw]" />}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.span>
    </>
  );
}

export function DialFace({ cities, home, snapped, disp, working, hourCycle, weekday }: {
  cities: TimeDialCity[]; home: TimeDialCity; snapped: number; disp: MotionValue<number>;
  working: [number, number]; hourCycle: 12 | 24; weekday: number;
}) {
  const handRotate = useTransform(disp, (v) => angleOf(v + home.offset));
  const homeLocal = snapped + home.offset;
  const parts = clockParts(homeLocal, hourCycle);
  const dayName = WEEKDAYS[mod(weekday + Math.floor(homeLocal / 1440), 7)] ?? "";
  let trackIndex = 0;
  return (
    <div aria-hidden dir="ltr" className="absolute inset-0">
      <svg viewBox="0 0 256 256" className="absolute inset-0 size-full">
        <circle cx={C} cy={C} r={124.6} className="fill-(--surface)" />
        <path
          d={sectorPath(C, C, 124.6, 50, working[0], working[1])}
          style={{
            fill: "color-mix(in oklab, var(--tone-green) 9%, transparent)",
            stroke: "color-mix(in oklab, var(--tone-green) 22%, transparent)",
          }}
          strokeWidth={1}
        />
        <circle cx={C} cy={C} r={124.6} fill="none" className="stroke-(--border)" strokeWidth={1} />
        <circle cx={C} cy={C} r={HOME_R} fill="none" className="stroke-(--border)" strokeWidth={1} />
        {TRACK_R.slice(0, Math.max(0, cities.length - 1)).map((r) => (
          <circle key={r} cx={C} cy={C} r={r} fill="none" className="stroke-(--border-strong)" strokeWidth={1} strokeDasharray="0.1 3.2" strokeLinecap="round" opacity={0.7} />
        ))}
        <circle cx={C} cy={C} r={47.8} className="fill-(--surface) stroke-(--border-subtle)" strokeWidth={1} />
        {Array.from({ length: 24 }, (_, h) => {
          const major = h % 6 === 0;
          const p1 = polar(C, C, major ? 114.5 : 116.2, h * 60);
          const p2 = polar(C, C, major ? 120 : 119.5, h * 60);
          return (
            <line key={h} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
              className={major ? "stroke-(--text-muted)" : "stroke-(--border-strong)"}
              strokeWidth={major ? 1.4 : 1} strokeLinecap="round" />
          );
        })}
      </svg>
      <span className="absolute start-1/2 top-[16.6px] -translate-x-1/2 text-[9.5px] font-medium text-muted"><bdi dir="ltr">Noon</bdi></span>
      <span className="absolute bottom-[16.6px] start-1/2 -translate-x-1/2 text-[9.5px] font-medium text-muted"><bdi dir="ltr">12 AM</bdi></span>
      <span className="absolute start-[19.2px] top-1/2 -translate-y-1/2 text-[9.5px] font-medium text-muted"><bdi dir="ltr">6 AM</bdi></span>
      <span className="absolute end-[19.2px] top-1/2 -translate-y-1/2 text-[9.5px] font-medium text-muted"><bdi dir="ltr">6 PM</bdi></span>
      <motion.div style={{ rotate: handRotate }} className="absolute inset-0 z-10">
        <span
          className="absolute start-1/2 top-[17.3%] h-[11.1%] w-[2px] -translate-x-1/2 rounded-full"
          style={{ backgroundColor: ACCENT }}
        />
      </motion.div>
      {cities.map((city) => {
        const isHome = city.id === home.id;
        const radius = isHome ? HOME_R : TRACK_R[trackIndex++] ?? 46.9;
        return <Bead key={city.id} city={city} radius={radius} home={isHome} snapped={snapped} disp={disp} working={working} />;
      })}
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center" dir="ltr">
        <span style={{ fontSize: "4.2cqw" }} className="font-medium leading-[1.25] text-secondary">
          <Roll value={home.name} />
        </span>
        <span style={{ fontSize: "10.5cqw" }} className="flex items-baseline font-medium leading-[1.3] tracking-[-0.02em] text-foreground">
          <Roll value={parts.hour} />
          <span className="px-[0.03em]">:</span>
          <Roll value={parts.minute} />
          {parts.meridiem && (
            <span style={{ fontSize: "4.4cqw" }} className="ms-[0.35em] font-medium text-secondary">
              <Roll value={parts.meridiem} />
            </span>
          )}
        </span>
        <span style={{ fontSize: "3.8cqw" }} className="font-normal leading-[1.25] text-muted">
          <Roll value={dayName} />
        </span>
      </div>
    </div>
  );
}
