import { motion } from "motion/react";
import { ACCENT_FILL, cn } from "./cn";
import { SectionHead } from "./parts";
import type { CallSpeaker } from "./types";

const SEGMENTS = [
  ACCENT_FILL,
  "bg-[color-mix(in_oklab,var(--accent)_42%,var(--surface))]",
  "bg-[color-mix(in_oklab,var(--foreground)_62%,var(--surface))]",
  "bg-[color-mix(in_oklab,var(--foreground)_33%,var(--surface))]",
];

export function TalkTime({
  speakers,
  company,
  reduced,
}: {
  speakers: CallSpeaker[];
  company: string;
  reduced: boolean;
}) {
  const ordered = [
    ...speakers.filter((s) => s.side === "internal"),
    ...speakers.filter((s) => s.side === "external"),
  ];
  const total = ordered.reduce((sum, s) => sum + s.talk, 0) || 1;
  const share = (s: CallSpeaker) => Math.round((s.talk / total) * 100);
  const sideShare = (side: CallSpeaker["side"]) =>
    Math.round(
      (ordered.filter((s) => s.side === side).reduce((a, s) => a + s.talk, 0) / total) * 100,
    );

  return (
    <div className="border-t border-border-subtle px-6 py-4 @max-[460px]:px-4">
      <SectionHead
        title="Talk time"
        meta={
          <bdi dir="ltr">
            Your team {sideShare("internal")}% · {company} {sideShare("external")}%
          </bdi>
        }
      />
      <div
        role="img"
        aria-label={ordered.map((s) => `${s.name} ${share(s)}%`).join(", ")}
        className="mt-2 flex h-2 gap-0.5 overflow-hidden"
      >
        {ordered.map((s, i) => (
          <motion.span
            key={s.id}
            className={cn("h-full rounded-[2px]", SEGMENTS[i % SEGMENTS.length])}
            initial={reduced ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
            style={{ width: `${(s.talk / total) * 100}%`, transformOrigin: "left" }}
          />
        ))}
      </div>
      <ul className="mt-3 grid grid-cols-4 gap-x-4 gap-y-2 @max-[560px]:grid-cols-2">
        {ordered.map((s, i) => (
          <li key={s.id} className="flex min-w-0 items-center gap-2 text-xs">
            <span className={cn("size-2 shrink-0 rounded-[2px]", SEGMENTS[i % SEGMENTS.length])} aria-hidden="true" />
            <span className="truncate text-secondary">
              <bdi dir="ltr">{s.name}</bdi>
            </span>
            <span className="ms-auto font-normal text-foreground tabular-nums">{share(s)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
