import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { EyeOff } from "lucide-react";
import { AvatarOrb, VenuePhoto } from "./art";
import { useSpoilerScope } from "./context";
import { Spoiler } from "./spoiler";

const OWN_BG =
  "light-dark(var(--accent), oklch(from var(--accent) max(l, min(calc(l + 0.08), 0.63)) c h))";
const IN_BG = "light-dark(var(--surface-muted), var(--surface))";

function Bubble({
  own = false,
  grouped = false,
  children,
}: {
  own?: boolean;
  grouped?: boolean;
  children: ReactNode;
}) {
  const scope = useSpoilerScope();
  return (
    <p
      dir="auto"
      className={
        "max-w-[86%] rounded-[18px] px-[13px] pt-2 pb-[9px] @min-[640px]:max-w-[74%] " +
        (own ? "self-end text-white" : "self-start") +
        (grouped ? "" : " mt-2.5")
      }
      style={{ backgroundColor: own ? (scope.accent ?? OWN_BG) : IN_BG }}
    >
      {children}
    </p>
  );
}

/** The built-in sample conversation shown when SpoilerDust has no children. */
export function SampleConversation() {
  const scope = useSpoilerScope();
  const [revealed, setRevealed] = useState([false, false, false, false]);
  const count = revealed.filter(Boolean).length;
  const setOne = (i: number) => (next: boolean) =>
    setRevealed((prev) => prev.map((v, j) => (j === i ? next : v)));

  const hideAll = () => {
    if (!count) return;
    scope.suppressAnnouncements();
    setRevealed([false, false, false, false]);
    scope.announce(count === 1 ? "1 spoiler hidden" : `${count} spoilers hidden`);
  };

  return (
    <section
      aria-label="Conversation with Chloe Nguyen"
      className="flex flex-col overflow-hidden rounded-3xl border border-border bg-[light-dark(var(--surface),var(--background))] text-[13px] leading-[18.85px] tracking-[-0.005em] @max-[440px]:rounded-none @max-[440px]:border-0 @max-[440px]:bg-transparent"
    >
      <header className="flex items-center gap-3 border-b border-border-subtle px-5 py-4">
        <AvatarOrb />
        <div className="min-w-0">
          <p dir="auto" className="font-medium">Chloe Nguyen</p>
          <p dir="auto" className="text-xs leading-[17.4px] text-muted">
            Planning Sam&rsquo;s birthday
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-1 px-4 py-5">
        <Bubble grouped>Found a spot for Sam&rsquo;s party.</Bubble>
        <figure
          className="max-w-[86%] self-start rounded-[18px] p-1 @min-[640px]:max-w-[74%]"
          style={{ backgroundColor: IN_BG }}
        >
          <Spoiler
            media
            label="venue photo"
            revealed={revealed[0]}
            onRevealedChange={setOne(0)}
            className="aspect-[4/3] w-[292px] max-w-full rounded-[14px]"
          >
            <VenuePhoto />
          </Spoiler>
          <figcaption dir="auto" className="px-[9px] pt-[7px] pb-1">
            Room for twenty.
          </figcaption>
        </figure>
        <Bubble own>How do we get in?</Bubble>
        <Bubble>
          Side door code{" "}
          <Spoiler label="door code" revealed={revealed[1]} onRevealedChange={setOne(1)}>
            4815
          </Spoiler>
          .
        </Bubble>
        <Bubble own>
          I got him{" "}
          <Spoiler label="gift" revealed={revealed[2]} onRevealedChange={setOne(2)}>
            a black Leica M6
          </Spoiler>
          .
        </Bubble>
        <Bubble>
          See you{" "}
          <Spoiler label="time" revealed={revealed[3]} onRevealedChange={setOne(3)}>
            Saturday at 8
          </Spoiler>
          !
        </Bubble>
      </div>

      <footer className="flex items-center justify-between gap-3 border-t border-border-subtle py-3 ps-5 pe-3">
        <p dir="auto" className="text-muted">
          <span className="relative inline-block w-[1ch] tabular-nums">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={count}
                initial={{ y: 8, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -8, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="inline-block"
              >
                {count}
              </motion.span>
            </AnimatePresence>
          </span>{" "}
          of 4 revealed
        </p>
        <button
          type="button"
          onClick={hideAll}
          disabled={!count}
          className={
            "flex h-8 items-center justify-center gap-2 rounded-[13px] border border-border px-3 " +
            "text-[13px] leading-[18.85px] font-medium transition-colors duration-150 select-none " +
            "focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none " +
            (count
              ? "cursor-pointer bg-surface text-foreground hover:bg-surface-muted"
              : "cursor-not-allowed bg-surface-muted text-muted")
          }
        >
          <EyeOff size={16} aria-hidden="true" />
          Hide all
        </button>
      </footer>
    </section>
  );
}
