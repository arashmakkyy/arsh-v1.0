import { motion } from "motion/react";
import type { CSSProperties, ReactNode } from "react";

/** Pale iridescent avatar orb: near-white centre, tinted rim, soft crescent. */
export function Orb({ hue, size }: { hue: string; size: string }) {
  const style: CSSProperties = {
    width: size,
    height: size,
    background: [
      `radial-gradient(circle at 34% 28%, white 0%, color-mix(in oklab, white 72%, transparent) 34%, transparent 62%)`,
      `radial-gradient(circle at 76% 84%, color-mix(in oklab, var(--tone-orchid) 38%, transparent) 0%, transparent 56%)`,
      `radial-gradient(circle at 18% 88%, color-mix(in oklab, var(--tone-teal) 30%, transparent) 0%, transparent 52%)`,
      `radial-gradient(circle at 50% 46%, color-mix(in oklab, ${hue} 22%, white) 0%, color-mix(in oklab, ${hue} 42%, white) 58%, color-mix(in oklab, ${hue} 64%, white) 88%, color-mix(in oklab, ${hue} 66%, black) 100%)`,
    ].join(","),
    boxShadow:
      "inset 0 0 0 1px color-mix(in oklab, var(--foreground) 16%, transparent), inset -2px -4px 7px color-mix(in oklab, black 16%, transparent), inset 2px 3px 6px color-mix(in oklab, white 75%, transparent)",
  };
  return <span aria-hidden="true" className="block flex-none rounded-full" style={style} />;
}

export interface PersonRow {
  name: string;
  sub: string;
  time: string;
  hue: string;
  strong?: boolean;
  unread?: boolean;
}

/** One inbox / activity row, sized in container units so scenes scale. */
export function SceneRow({ row, tall }: { row: PersonRow; tall?: boolean }) {
  return (
    <span
      className="flex w-full items-center bg-surface"
      style={{
        height: tall ? "17.9cqw" : "17cqw",
        paddingInline: "4cqw",
        gap: "3cqw",
        boxShadow: "inset 0 -1px 0 var(--border-subtle)",
      }}
    >
      <Orb hue={row.hue} size={tall ? "9.5cqw" : "8.8cqw"} />
      <span className="flex min-w-0 flex-1 flex-col" style={{ gap: "0.8cqw" }}>
        <bdi
          className="truncate font-normal text-foreground"
          style={{ fontSize: "clamp(12px, 3.4cqw, 15px)", lineHeight: 1.2, fontWeight: row.strong ? 500 : 400 }}
        >
          {row.name}
        </bdi>
        <bdi
          className={`truncate ${row.strong ? "text-foreground" : "text-secondary"}`}
          style={{ fontSize: "clamp(12px, 2.95cqw, 13px)", lineHeight: 1.2 }}
        >
          {row.sub}
        </bdi>
      </span>
      <span className="flex flex-none flex-col items-end" style={{ gap: "1.2cqw" }}>
        <bdi className="text-muted" style={{ fontSize: "clamp(12px, 2.72cqw, 12px)", lineHeight: 1.2 }}>
          {row.time}
        </bdi>
        {row.unread ? (
          <span className="block rounded-full" style={{ width: "1.6cqw", height: "1.6cqw", background: "var(--go-accent)" }} />
        ) : null}
      </span>
    </span>
  );
}

/**
 * The glassy fingertip that demonstrates each gesture: a white orb with a
 * soft shadow, plus a dotted accent trail behind it. Positioned by the
 * scene through motion values on the wrapper.
 */
export function Fingertip({ trail }: { trail?: "start" | "top" | "none" }) {
  const dots = [0, 1, 2, 3, 4, 5];
  return (
    <span aria-hidden="true" className="pointer-events-none absolute block" style={{ width: "9cqw", height: "9cqw" }}>
      {trail && trail !== "none"
        ? dots.map((i) => (
            <span
              key={i}
              className="absolute block rounded-full"
              style={{
                width: "1.1cqw",
                height: "1.1cqw",
                background: "var(--go-accent)",
                opacity: 0.55 - i * 0.085,
                ...(trail === "start"
                  ? { insetInlineEnd: `${-14 - i * 34}%`, top: "46%" }
                  : { left: "46%", top: `${-34 - i * 34}%` }),
              }}
            />
          ))
        : null}
      <span
        className="absolute inset-0 block rounded-full"
        style={{
          background:
            "radial-gradient(circle at 34% 28%, var(--control-thumb) 0%, color-mix(in oklab, var(--control-thumb) 84%, transparent) 58%, color-mix(in oklab, var(--control-thumb) 62%, transparent) 100%)",
          border: "1px solid color-mix(in oklab, var(--foreground) 10%, transparent)",
          boxShadow: "0 3cqw 5cqw color-mix(in oklab, black 20%, transparent), 0 0.6cqw 1.4cqw color-mix(in oklab, black 14%, transparent)",
          backdropFilter: "blur(2px)",
        }}
      />
    </span>
  );
}

/** Expanding touch ripple ring centred on its wrapper. */
export function Ripple({ delay = 0, playKey }: { delay?: number; playKey: number }) {
  return (
    <motion.span
      key={playKey}
      aria-hidden="true"
      className="pointer-events-none absolute block rounded-full"
      style={{
        width: "9cqw",
        height: "9cqw",
        border: "0.55cqw solid var(--go-accent)",
      }}
      initial={{ scale: 0.55, opacity: 0.75 }}
      animate={{ scale: 2.1, opacity: 0 }}
      transition={{ duration: 0.85, delay, ease: "easeOut" }}
    />
  );
}

export function SceneLabel({ children }: { children: ReactNode }) {
  return (
    <span
      className="absolute font-medium text-secondary"
      style={{ top: "2.3cqw", insetInlineStart: "7cqw", fontSize: "clamp(12px, 3.2cqw, 14px)", lineHeight: 1.2 }}
    >
      <bdi>{children}</bdi>
    </span>
  );
}
