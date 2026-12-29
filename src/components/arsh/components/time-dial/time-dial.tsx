import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { DialFace } from "./dial";
import { CityRows } from "./rows";
import { clamp, formatClock, mod, WEEKDAYS } from "./math";
import type { TimeDialProps } from "./types";

const snap15 = (v: number) => Math.round(v / 15) * 15;

export function TimeDial({
  cities, value, defaultValue = 0, onValueChange, homeId, defaultHomeId, onHomeChange,
  min = -Infinity, max = Infinity, weekday = 1, hourCycle = 12,
  workingHours = [540, 1080], label = "Time", labels = {}, className,
}: TimeDialProps) {
  const reduced = useReducedMotion();
  const [innerValue, setInnerValue] = useState(defaultValue);
  const target = value ?? innerValue;
  const [innerHome, setInnerHome] = useState(defaultHomeId ?? cities[0]?.id);
  const home = cities.find((c) => c.id === (homeId ?? innerHome)) ?? cities[0]!;
  const disp = useMotionValue(target);
  const [snapped, setSnapped] = useState(() => snap15(target));
  const animRef = useRef<{ stop: () => void } | null>(null);
  const dragRef = useRef<{ angle: number; raw: number; last: number; time: number; velocity: number } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => disp.on("change", (v) => {
    const s = snap15(v);
    setSnapped((prev) => (prev === s ? prev : s));
  }), [disp]);

  const settle = useCallback((destination: number, velocity = 0) => {
    const clamped = clamp(destination, min, max);
    if (value === undefined) setInnerValue(clamped);
    onValueChange?.(clamped);
    animRef.current?.stop();
    if (reduced) { disp.set(clamped); return; }
    animRef.current = animate(disp, clamped, {
      type: "spring", stiffness: 170, damping: 26, mass: 1, velocity,
    });
  }, [disp, max, min, onValueChange, reduced, value]);

  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    if (dragRef.current) return;
    animRef.current?.stop();
    if (reduced) disp.set(target);
    else animRef.current = animate(disp, target, { type: "spring", stiffness: 170, damping: 26, mass: 1 });
  }, [target, disp, reduced]);

  const angleAt = (e: React.PointerEvent) => {
    const rect = stageRef.current!.getBoundingClientRect();
    return Math.atan2(e.clientX - (rect.left + rect.width / 2), -(e.clientY - (rect.top + rect.height / 2))) * 180 / Math.PI;
  };

  const rubber = (raw: number) => {
    if (raw < min) return min + (raw - min) * 0.35;
    if (raw > max) return max + (raw - max) * 0.35;
    return raw;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    animRef.current?.stop();
    dragRef.current = { angle: angleAt(e), raw: disp.get(), last: disp.get(), time: performance.now(), velocity: 0 };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    const angle = angleAt(e);
    let delta = angle - drag.angle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    drag.angle = angle;
    drag.raw += delta * 4;
    const now = performance.now();
    const dt = Math.max(1, now - drag.time);
    drag.velocity = drag.velocity * 0.7 + ((drag.raw - drag.last) / dt) * 1000 * 0.3;
    drag.last = drag.raw;
    drag.time = now;
    let shown = rubber(drag.raw);
    const nearest = snap15(shown);
    if (Math.abs(nearest - shown) < 6) shown += (nearest - shown) * 0.4;
    disp.set(shown);
  };
  const onPointerUp = () => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    const coast = reduced ? 0 : clamp(drag.velocity * 0.22, -240, 240);
    settle(snap15(drag.raw + coast), reduced ? 0 : drag.velocity);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const homeLocal = target + home.offset;
    const dayStart = Math.floor(homeLocal / 1440) * 1440 - home.offset;
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = snap15(target) + 15;
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = snap15(target) - 15;
    else if (e.key === "PageUp") next = snap15(target) + 60;
    else if (e.key === "PageDown") next = snap15(target) - 60;
    else if (e.key === "Home") next = dayStart;
    else if (e.key === "End") next = dayStart + 1425;
    if (next === null) return;
    e.preventDefault();
    settle(next);
  };

  const chooseHome = (id: string) => {
    if (homeId === undefined) setInnerHome(id);
    onHomeChange?.(id);
  };

  const homeLocal = snapped + home.offset;
  const announcement = useMemo(() => cities
    .filter((c) => c.id !== home.id)
    .map((c) => {
      const local = snapped + c.offset;
      const diff = Math.floor(local / 1440) - Math.floor(homeLocal / 1440);
      const suffix = diff > 0 ? `, ${labels.nextDay ?? "next day"}` : diff < 0 ? `, ${labels.previousDay ?? "previous day"}` : "";
      return `${c.name} ${formatClock(local, hourCycle)}${suffix}`;
    })
    .join(". "), [cities, home.id, homeLocal, hourCycle, labels.nextDay, labels.previousDay, snapped]);

  return (
    <div className={`@container w-full max-w-[720px] ${className ?? ""}`}>
      <div className="flex flex-col items-center gap-[18px] @min-[600px]:flex-row @min-[600px]:gap-8">
        <motion.div
          ref={stageRef}
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={1439}
          aria-valuenow={mod(homeLocal, 1440)}
          aria-valuetext={`${formatClock(homeLocal, hourCycle)}, ${WEEKDAYS[mod(weekday + Math.floor(homeLocal / 1440), 7)]}, ${home.name}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
          whileTap={reduced ? undefined : { scale: 0.995 }}
          className="relative aspect-square w-[min(100%,256px)] shrink-0 cursor-grab touch-none select-none rounded-full outline-none [container-type:inline-size] focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-2 active:cursor-grabbing @min-[600px]:w-[min(40cqw,288px)]"
        >
          <DialFace cities={cities} home={home} snapped={snapped} disp={disp} working={workingHours} hourCycle={hourCycle} weekday={weekday} />
        </motion.div>
        <CityRows cities={cities} home={home} snapped={snapped} working={workingHours} hourCycle={hourCycle} labels={labels} onHome={chooseHome} />
      </div>
      <p className="sr-only">
        {labels.hint ?? "Drag around the dial or use the arrow keys to move in 15 minute steps. Page Up and Page Down move by an hour."}
      </p>
      <p aria-live="polite" className="sr-only">{announcement}</p>
    </div>
  );
}
