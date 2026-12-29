import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "./cn";

/** Fades a value in between two loop times (ms). */
export function fade(time: number, from: number, to: number): number {
  if (time <= from) return 0;
  if (time >= to) return 1;
  return (time - from) / (to - from);
}

/** Streams text in chunks of three words, each chunk only fading in. */
export function Streamed({
  text,
  time,
  start,
  chunkMs = 70,
}: {
  text: string;
  time: number;
  start: number;
  chunkMs?: number;
}) {
  const words = text.split(" ");
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += 3) chunks.push(words.slice(i, i + 3).join(" "));
  return (
    <>
      {chunks.map((chunk, i) => (
        <span key={i} style={{ opacity: fade(time, start + i * chunkMs, start + i * chunkMs + 180) }}>
          {chunk}
          {i < chunks.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}

export function Shimmer({ children }: { children: string }) {
  const reduced = useReducedMotion();
  if (reduced) return <bdi dir="ltr">{children}</bdi>;
  return (
    <motion.bdi
      dir="ltr"
      className="bg-clip-text text-transparent"
      style={{
        backgroundImage:
          "linear-gradient(100deg, var(--text-muted) 35%, var(--foreground) 50%, var(--text-muted) 65%)",
        backgroundSize: "200% 100%",
      }}
      animate={{ backgroundPosition: ["120% 0", "-80% 0"] }}
      transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
    >
      {children}
    </motion.bdi>
  );
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "flex h-[176px] w-full max-w-[420px] flex-col overflow-hidden rounded-2xl bg-surface text-xs leading-[18px] text-foreground shadow-[0_0_0_1px_var(--border-subtle),0_10px_28px_oklch(0_0_0/0.07),0_2px_6px_oklch(0_0_0/0.04)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function PanelHeader({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-[37px] shrink-0 items-center gap-1.5 border-b border-border-subtle px-4">
      {children}
    </div>
  );
}

