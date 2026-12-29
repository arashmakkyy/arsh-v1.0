import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";

/** Outline of the dock surface, optionally with a tray tab grown out of the top. */
export function surfacePath(w: number, trayX: number, trayW: number, trayH: number): string {
  const r = 20;
  const tx = trayX;
  const te = trayX + trayW;
  const top = -trayH;
  const cr = Math.min(18, trayH);
  return [
    `M${r} 0`,
    `L${tx - 10} 0`,
    `Q${tx} 0 ${tx} ${-Math.min(10, trayH)}`,
    `L${tx} ${top + cr}`,
    `Q${tx} ${top} ${tx + cr} ${top}`,
    `L${te - cr} ${top}`,
    `Q${te} ${top} ${te} ${top + cr}`,
    `L${te} ${-Math.min(10, trayH)}`,
    `Q${te} 0 ${te + 10} 0`,
    `L${w - r} 0`,
    `A${r} ${r} 0 0 1 ${w} ${r}`,
    `L${w} ${52 - r}`,
    `A${r} ${r} 0 0 1 ${w - r} 52`,
    `L${r} 52`,
    `A${r} ${r} 0 0 1 0 ${52 - r}`,
    `L0 ${r}`,
    `A${r} ${r} 0 0 1 ${r} 0`,
    "Z",
  ].join(" ");
}

export function Glyph({ id, children }: { id: string; children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <span className="relative grid size-5 place-items-center [&_svg]:size-5">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={id}
          className="grid place-items-center"
          initial={reduced ? { opacity: 0 } : { opacity: 0, filter: "blur(4px)", scale: 0.85 }}
          animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, filter: "blur(4px)", scale: 0.85 }}
          transition={pickTransition(reduced, motionTokens.spring.responsive)}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function RollingDigit({ digit }: { digit: string }) {
  const reduced = useReducedMotion();
  const n = Number(digit);
  if (Number.isNaN(n)) return <span className="inline-block h-4 leading-4">{digit}</span>;
  return (
    <span className="relative inline-block h-4 w-[7px] overflow-hidden" aria-hidden="true">
      <motion.span
        className="absolute start-0 top-0 flex flex-col"
        animate={{ y: -n * 16 }}
        transition={pickTransition(reduced, motionTokens.spring.responsive)}
      >
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="h-4 leading-4">
            {i}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export function Badge({ count }: { count: number }) {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {count > 0 && (
        <motion.span
          key="badge"
          aria-hidden="true"
          className="pointer-events-none absolute end-[2px] top-[3px] z-10 flex h-[18px] min-w-[17px] items-center justify-center overflow-hidden rounded-full border border-accent/30 bg-accent px-[3px] text-[12px] font-medium leading-none text-white shadow-[0_0_0_2px_var(--surface)] dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]"
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.5 }}
          transition={pickTransition(reduced, motionTokens.spring.snappy)}
        >
          {String(count)
            .split("")
            .map((d, i) => (
              <RollingDigit key={i} digit={d} />
            ))}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

export interface LabelData {
  key: string;
  text: string;
  shortcut?: string;
  center: number;
  width: number;
  lift: number;
}

export function DockLabel({ data, visible }: { data: LabelData | null; visible: boolean }) {
  const reduced = useReducedMotion();
  if (!data) return null;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute z-[4] flex h-7 items-center overflow-hidden rounded-[10px] bg-foreground text-background shadow-[0_8px_24px_-8px_oklch(0%_0_0/0.1),0_1px_3px_oklch(0%_0_0/0.035)] dark:shadow-[0_10px_28px_-8px_oklch(0%_0_0/0.45)]"
      initial={false}
      animate={{
        x: data.center - data.width / 2,
        width: data.width,
        opacity: visible ? 1 : 0,
        y: visible ? 0 : 4,
        scale: visible ? 1 : 0.96,
      }}
      transition={pickTransition(reduced, motionTokens.spring.responsive)}
      style={{ left: 0, bottom: `calc(100% + ${data.lift}px)` }}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={data.key}
          className="flex items-center gap-2 whitespace-nowrap px-2.5 text-[12px] font-medium leading-none"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={pickTransition(reduced, { duration: 0.16, ease: motionTokens.ease.standard })}
        >
          {data.text}
          {data.shortcut && (
            <kbd className="grid h-4 min-w-4 place-items-center rounded-lg bg-background/20 px-1 font-sans text-[10px] font-medium leading-none opacity-80">
              {data.shortcut}
            </kbd>
          )}
        </motion.span>
      </AnimatePresence>
    </motion.div>
  );
}
