import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { useSpoilerScope } from "./context";
import type { SpoilerEntry, SpoilerProps } from "./types";

let nextId = 1;

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * A hidden run of text, or with `media` a hidden block such as a photo.
 * Must sit inside SpoilerDust, which draws its dust. Text keeps its place
 * in the line, so hiding and revealing never reflows the message.
 */
export function Spoiler({
  children,
  revealed: controlled,
  defaultRevealed = false,
  onRevealedChange,
  media = false,
  label = "spoiler",
  className,
  style,
}: SpoilerProps) {
  const scope = useSpoilerScope();
  const [uncontrolled, setUncontrolled] = useState(defaultRevealed);
  const revealed = controlled ?? uncontrolled;
  const elRef = useRef<HTMLSpanElement>(null);
  const veilRef = useRef<HTMLSpanElement>(null);
  const idRef = useRef(0);
  if (!idRef.current) idRef.current = nextId++;
  const [focused, setFocused] = useState(false);
  const entryRef = useRef<SpoilerEntry | null>(null);
  const prevRef = useRef(revealed);

  // Register with the scope engine once mounted (words/veil resolved here).
  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    const entry: SpoilerEntry = {
      id: idRef.current,
      el,
      media,
      label,
      revealed,
      words: media ? [] : [...el.querySelectorAll<HTMLElement>("[data-spoiler-word]")],
      veil: media ? veilRef.current : null,
    };
    entryRef.current = entry;
    return scope.register(entry);
    // Registration is mount-only; label/media are treated as static.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope]);

  // Play the wave whenever the revealed state changes after mount.
  useLayoutEffect(() => {
    if (prevRef.current === revealed) return;
    prevRef.current = revealed;
    scope.playToggle(idRef.current, revealed);
    if (!scope.announcementsSuppressed()) {
      scope.announce(`${capitalize(label)} ${revealed ? "revealed" : "hidden"}`);
    }
  }, [revealed, scope, label]);

  const toggle = useCallback(
    (origin?: { x: number; y: number }) => {
      if (origin) scope.setOrigin(idRef.current, origin.x, origin.y);
      const next = !revealed;
      if (controlled === undefined) setUncontrolled(next);
      onRevealedChange?.(next);
    },
    [controlled, onRevealedChange, revealed, scope],
  );

  const onClick = (e: MouseEvent<HTMLSpanElement>) => {
    const host = elRef.current?.closest("[data-spoiler-dust]") as HTMLElement | null;
    const rect = (host ?? elRef.current)?.getBoundingClientRect();
    toggle(
      rect ? { x: e.clientX - rect.left, y: e.clientY - rect.top } : undefined,
    );
  };

  const onKeyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle();
    }
  };

  const words = useMemo(() => {
    if (media || typeof children !== "string") return null;
    return children.split(/(\s+)/).filter(Boolean);
  }, [children, media]);

  const wordStyle = {
    opacity: revealed ? 1 : 0,
    filter: revealed ? "blur(0px)" : "blur(4px)",
    transitionProperty: "opacity, filter",
    transitionDuration: "180ms",
  } as const;

  const content = media ? (
    <>
      <span className="block h-full w-full" aria-hidden={!revealed || undefined}>
        {children}
      </span>
      <span
        ref={veilRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 block rounded-[inherit] backdrop-blur-[22px] backdrop-saturate-[1.2]"
        style={{
          backgroundColor: `oklch(18% 0 0 / ${focused && !revealed ? 0.26 : 0.16})`,
          color: "oklch(98.5% 0 0)",
          opacity: revealed ? 0 : 1,
          transition: "background-color 140ms",
        }}
      />
    </>
  ) : words ? (
    <span aria-hidden={!revealed || undefined}>
      {words.map((word, i) =>
        /^\s+$/.test(word) ? (
          word
        ) : (
          <span key={i} data-spoiler-word="" style={wordStyle}>
            {word}
          </span>
        ),
      )}
    </span>
  ) : (
    <span aria-hidden={!revealed || undefined}>
      <span data-spoiler-word="" style={wordStyle}>
        {children}
      </span>
    </span>
  );

  return (
    <span
      ref={elRef}
      role="button"
      tabIndex={0}
      aria-pressed={revealed}
      aria-label={revealed ? undefined : `Reveal ${label}`}
      onClick={onClick}
      onKeyDown={onKeyDown}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      className={
        (media
          ? "relative block overflow-hidden bg-surface select-none "
          : "rounded-lg px-0.5 -mx-0.5 transition-colors duration-150 select-none ") +
        "cursor-pointer outline-none focus-visible:bg-[color-mix(in_oklab,currentColor_10%,transparent)] " +
        "focus-visible:ring-2 focus-visible:ring-focus " +
        (className ?? "")
      }
      style={style}
    >
      {content}
    </span>
  );
}
