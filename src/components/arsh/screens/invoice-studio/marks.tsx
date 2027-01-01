import type { ClientMark } from "./types";

/** Geometric marks for the fictional sample brands. */
export function ClientMarkIcon({ mark, size = 16 }: { mark: ClientMark; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 16 16",
    "aria-hidden": true,
    className: "shrink-0 text-foreground",
  } as const;
  switch (mark) {
    case "cube":
      return (
        <svg {...common} fill="currentColor">
          <path d="M8 1.2 13.8 4.5 8 7.8 2.2 4.5 8 1.2Z" />
          <path d="M2.2 5.6 7.4 8.6v6L2.2 11.6v-6Z" opacity="0.72" />
          <path d="M13.8 5.6v6l-5.2 3v-6l5.2-3Z" opacity="0.45" />
        </svg>
      );
    case "half":
      return (
        <svg {...common} fill="currentColor">
          <path d="M8 1.5a6.5 6.5 0 1 0 0 13V1.5Z" />
          <path d="M9.8 2.2a6.5 6.5 0 0 1 0 11.6V2.2Z" opacity="0.35" />
        </svg>
      );
    case "pie":
      return (
        <svg {...common} fill="currentColor">
          <path d="M6.8 2.1A6.4 6.4 0 1 0 13.9 9.2H6.8V2.1Z" />
          <path d="M9.4 1.6a6.4 6.4 0 0 1 5 5H9.4v-5Z" opacity="0.55" />
        </svg>
      );
    case "arch":
      return (
        <svg {...common} fill="currentColor">
          <path d="M2.5 14V2.5h11V14h-3.8V8.2H6.3V14H2.5Z" />
        </svg>
      );
    case "leaf":
      return (
        <svg {...common} fill="currentColor">
          <path d="M13.8 2.2C8.6 2.4 3.4 4.6 2.6 10c-.2 1.5.3 2.9 1.2 3.8.7-3.4 3.4-7 7.2-9-3 2.6-5.4 6-6.2 9.2.8.4 1.8.5 2.9.3 4.4-.9 6.3-6.4 6.1-12.1Z" />
        </svg>
      );
    case "blob":
      return (
        <svg {...common} fill="currentColor">
          <path d="M8.8 1.5c3.1.4 5.3 3 5.1 6.1-.2 3.5-3.1 6.4-6.6 6.7-1.9.2-3.7-.6-4.8-2L2 8.6C1.8 4.9 5.2 1.1 8.8 1.5Z" />
        </svg>
      );
    case "ring":
      return (
        <svg {...common} fill="currentColor">
          <path d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm2.6 4.1a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8Z" fillRule="evenodd" />
        </svg>
      );
  }
}

export function StudioMark({ size = 28, tile = false }: { size?: number; tile?: boolean }) {
  const glyph = (
    <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 16 16" aria-hidden fill="currentColor">
      <path d="M1.5 1.5h8v4.2H5.7v3.8H1.5v-8Zm13 13h-8v-4.2h3.8V9.5h4.2v5Z" />
    </svg>
  );
  if (!tile) return <span className="inline-flex shrink-0 text-foreground"><svg width={size * 0.9} height={size * 0.9} viewBox="0 0 16 16" aria-hidden fill="currentColor"><path d="M1.5 1.5h8v4.2H5.7v3.8H1.5v-8Zm13 13h-8v-4.2h3.8V9.5h4.2v5Z" /></svg></span>;
  return (
    <span
      aria-hidden
      style={{ width: size, height: size }}
      className="inline-flex shrink-0 items-center justify-center rounded-[7px] bg-foreground text-background"
    >
      {glyph}
    </span>
  );
}

/** Layered-gradient avatar orb, identical in light and dark. */
export function AvatarOrb({ size = 28, pale = false }: { size?: number; pale?: boolean }) {
  return (
    <span
      aria-hidden
      style={{
        width: size,
        height: size,
        background: pale
          ? "radial-gradient(circle at 35% 25%, oklch(99% 0.005 240) 0%, transparent 55%), radial-gradient(circle at 50% 65%, oklch(97% 0.01 250) 0%, oklch(94% 0.015 255) 100%)"
          : "radial-gradient(circle at 30% 18%, oklch(96% 0.03 230) 0%, transparent 42%), radial-gradient(circle at 82% 78%, oklch(84% 0.07 65) 0%, transparent 55%), radial-gradient(circle at 38% 45%, oklch(78% 0.1 255) 0%, oklch(66% 0.13 258) 55%, oklch(52% 0.12 262) 100%)",
        boxShadow: pale ? "inset 0 0 0 1px oklch(70% 0.02 255 / 0.18)" : "inset 0 0 0 1px oklch(38% 0.09 262 / 0.45), inset -3px -4px 6px oklch(80% 0.06 65 / 0.55)",
      }}
      className="inline-block shrink-0 rounded-full"
    />
  );
}

/** Duplicate-squares glyph with a plus, matching the reference action. */
export function DuplicatePlusIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="shrink-0">
      <path d="M5 9v10a2 2 0 0 0 2 2h10" />
      <rect x="8" y="3" width="13" height="13" rx="2.5" />
      <path d="M14.5 7v5M12 9.5h5" />
    </svg>
  );
}
