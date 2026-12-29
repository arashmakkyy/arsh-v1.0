import * as Switch from "@radix-ui/react-switch";
import { TriangleAlert } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { AnimatePresence } from "motion/react";
import { motionTokens, pickTransition } from "./motion";

/** Glossy portrait orb used when a person has no photo. */
export function PersonOrb({ name, src }: { name: string; src?: string }) {
  if (src) {
    return (
      <img
        src={src}
        alt=""
        className="size-5 shrink-0 rounded-full object-cover ring-1 ring-border-subtle"
      />
    );
  }
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) % 360;
  const hue = [255, 32, 160, 300, 222, 190][hash % 6]!;
  return (
    <span
      aria-hidden
      className="relative size-5 shrink-0 overflow-hidden rounded-full ring-1 ring-border-subtle"
      style={{
        background: [
          `radial-gradient(circle at 32% 26%, oklch(0.92 0.05 ${hue}) 0%, transparent 46%)`,
          `radial-gradient(circle at 74% 82%, oklch(0.55 0.16 ${(hue + 52) % 360}) 0%, transparent 58%)`,
          `radial-gradient(circle at 50% 42%, oklch(0.74 0.13 ${hue}) 0%, oklch(0.52 0.15 ${(hue + 24) % 360}) 78%)`,
        ].join(", "),
      }}
    >
      <span className="absolute inset-x-[18%] top-[7%] h-[34%] rounded-full bg-white/55 blur-[2px]" />
    </span>
  );
}

export function Meter({
  percent,
  fullLabel,
  warn,
}: {
  percent: number;
  fullLabel: string;
  warn: boolean;
}) {
  const reduced = useReducedMotion();
  return (
    <div
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={`${percent}% ${fullLabel}`}
      className="w-24 shrink-0 pt-1"
    >
      <p className="flex items-center justify-end gap-1 text-end text-xs leading-4 text-muted">
        {warn ? <TriangleAlert aria-hidden className="size-3.5 text-warning" /> : null}
        <bdi dir="ltr">
          <span className="tabular-nums text-foreground">{percent}%</span> {fullLabel}
        </bdi>
      </p>
      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-surface-muted" aria-hidden>
        <motion.div
          className={
            warn
              ? "h-full origin-left rounded-full bg-warning rtl:origin-right"
              : "h-full origin-left rounded-full bg-[oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h)] rtl:origin-right"
          }
          initial={false}
          animate={{ scaleX: Math.min(1, percent / 100) }}
          transition={pickTransition(reduced, motionTokens.spring.smooth)}
        />
      </div>
    </div>
  );
}

export function SettingRow({
  id,
  title,
  line,
  checked,
  onCheckedChange,
  divider,
}: {
  id: string;
  title: string;
  line: string;
  checked: boolean;
  onCheckedChange: (on: boolean) => void;
  divider?: boolean;
}) {
  const reduced = useReducedMotion();
  return (
    <div
      className={`flex items-center justify-between gap-4 py-2.5 ${
        divider ? "border-b border-border-subtle" : ""
      }`}
    >
      <div className="min-w-0">
        <label htmlFor={id} className="block text-[13px] leading-5 text-foreground">
          {title}
        </label>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={line}
            id={`${id}-line`}
            className="text-xs leading-4 text-muted"
            initial={{ opacity: 0, y: reduced ? 0 : 2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduced ? 0 : -2 }}
            transition={{ duration: reduced ? 0 : 0.16 }}
          >
            {line}
          </motion.p>
        </AnimatePresence>
      </div>
      <Switch.Root
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        aria-describedby={`${id}-line`}
        className="relative h-[38px] w-[42px] shrink-0 rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span
          aria-hidden
          className={`absolute inset-x-0 top-[7px] h-6 rounded-full p-[3px] transition-colors duration-200 ${
            checked
              ? "bg-[oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h)]"
              : "bg-control-track"
          }`}
        >
          <Switch.Thumb
            className={`block size-[18px] rounded-full bg-control-thumb shadow-[0_0_0_0.5px_oklch(0_0_0/0.07),0_1px_2px_oklch(0_0_0/0.14)] transition-transform duration-200 ${
              checked ? "translate-x-[18px] rtl:-translate-x-[18px]" : "translate-x-0"
            }`}
          />
        </span>
      </Switch.Root>
    </div>
  );
}

/** Splits text on the query (plain substring) and marks the matches. */
export function Highlighted({ text, query }: { text: string; query: string }) {
  const q = query.trim().toLowerCase();
  if (!q) return <>{text}</>;
  const parts: { value: string; mark: boolean }[] = [];
  let rest = text;
  for (;;) {
    const at = rest.toLowerCase().indexOf(q);
    if (at < 0) {
      parts.push({ value: rest, mark: false });
      break;
    }
    if (at > 0) parts.push({ value: rest.slice(0, at), mark: false });
    parts.push({ value: rest.slice(at, at + q.length), mark: true });
    rest = rest.slice(at + q.length);
  }
  return (
    <>
      {parts.map((part, i) =>
        part.mark ? (
          <mark
            key={i}
            className="rounded-[3px] bg-[color-mix(in_oklab,var(--accent)_22%,transparent)] text-inherit"
          >
            {part.value}
          </mark>
        ) : (
          <span key={i}>{part.value}</span>
        ),
      )}
    </>
  );
}

/** Bookmark with a plus at the top corner, as shown on the capture pill. */
export function BookmarkPlusGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M21 5.5H14M17.5 2V9" />
      <path d="M19 12V17.9808C19 20.2867 19 21.4396 18.2272 21.8523C16.7305 22.6514 13.9232 19.9852 12.59 19.1824C11.8168 18.7168 11.4302 18.484 11 18.484C10.5698 18.484 10.1832 18.7168 9.41 19.1824C8.0768 19.9852 5.26947 22.6514 3.77285 21.8523C3 21.4396 3 20.2867 3 17.9808V9.70753C3 6.07416 3 4.25748 4.17157 3.12874C5.34315 2 7.22876 2 11 2H12" />
    </svg>
  );
}
