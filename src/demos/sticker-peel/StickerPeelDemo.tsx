import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { StickerPeel, type StickerPeelItem, type StickerPlacement } from "../../components/arsh/components/sticker-peel";

const accentFill =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(l + 0.08, 0.63)) c h))";

function Mark() {
  return (
    <span
      className="flex aspect-square w-[clamp(60px,14.67cqw,88px)] items-center justify-center text-[oklch(100%_0_0)]"
      style={{ backgroundColor: accentFill }}
    >
      <svg viewBox="0 0 24 24" className="h-[clamp(27px,36%,35.2px)] w-[clamp(27px,36%,35.2px)]" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" aria-hidden="true">
        <path d="M3.5 19.7v-7a8.5 8.5 0 0 1 17 0v7" />
        <path d="M7.4 19.7v-6.7a4.6 4.6 0 0 1 9.2 0v6.7" />
        <path d="M12 19.7v-4.2" />
      </svg>
    </span>
  );
}

function Sparkle() {
  return (
    <span
      className="flex aspect-square w-[clamp(52px,12cqw,72px)] items-center justify-center text-[oklch(100%_0_0)]"
      style={{
        backgroundColor:
          "light-dark(color-mix(in oklab, var(--accent) 70%, black), color-mix(in oklab, var(--accent) 78%, black))",
      }}
    >
      <svg viewBox="0 0 24 24" className="h-[36%] w-[36%]" fill="currentColor" aria-hidden="true">
        <path d="M12 2.5c.9 5.2 2.3 7.7 9.5 9.5-7.2 1.8-8.6 4.3-9.5 9.5-.9-5.2-2.3-7.7-9.5-9.5C9.7 10.2 11.1 7.7 12 2.5Z" />
      </svg>
    </span>
  );
}

const stickers: StickerPeelItem[] = [
  { id: "mark", label: "Arsh mark sticker", shape: "circle", x: 0.32, y: 0.35, rotate: -6, content: <Mark /> },
  {
    id: "care", label: "Made with care sticker", shape: "pill", x: 0.66, y: 0.3, rotate: 4,
    content: (
      <span
        className="block px-[14px] py-3 text-[13px] leading-4 font-medium whitespace-nowrap"
        style={{
          backgroundColor: "color-mix(in oklab, var(--accent) 18%, oklch(100% 0 0))",
          color: "color-mix(in oklab, var(--accent) 74%, black)",
        }}
      >
        <bdi dir="ltr">Made with care</bdi>
      </span>
    ),
  },
  { id: "sparkle", label: "Sparkle sticker", shape: "rounded", x: 0.65, y: 0.65, rotate: 8, content: <Sparkle /> },
  {
    id: "ship", label: "Ship it sticker", shape: "pill", x: 0.37, y: 0.67, rotate: -3,
    content: (
      <span
        className="block px-[15px] py-3 text-[13px] leading-4 font-medium whitespace-nowrap"
        style={{
          backgroundColor: "oklch(from var(--foreground) 21% 0.006 285)",
          color: "oklch(from var(--foreground) 98% 0 0)",
        }}
      >
        <bdi dir="ltr">Ship it</bdi>
      </span>
    ),
  },
];

const initialPositions: Record<string, StickerPlacement> = Object.fromEntries(
  stickers.map((s) => [s.id, { x: s.x, y: s.y, rotate: s.rotate ?? 0 }]),
);

export function StickerPeelDemo() {
  const [positions, setPositions] = useState<Record<string, StickerPlacement> | undefined>(undefined);
  return (
    <div className="flex min-h-full items-center justify-center px-6 py-8">
      <div className="@container w-full max-w-[600px]">
        <StickerPeel
          stickers={stickers}
          positions={positions}
          onPositionsChange={setPositions}
          className="h-[min(375px,100cqw)] rounded-[24px] bg-surface-muted @max-[599px]:rounded-none @max-[599px]:bg-transparent"
        />
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={() => setPositions({ ...initialPositions })}
            className="flex h-8 cursor-pointer items-center gap-2.5 rounded-[13px] bg-surface-muted px-3 text-[13px] leading-none font-medium text-[light-dark(oklch(from_var(--foreground)_52%_0_0),oklch(from_var(--foreground)_67%_0_0))] outline-none transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]"
          >
            <RotateCcw size={16} aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
