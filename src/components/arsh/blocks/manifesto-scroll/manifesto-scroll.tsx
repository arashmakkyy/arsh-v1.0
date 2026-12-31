import { useMemo, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  DEFAULT_LABELS,
  DEFAULT_SENTENCES,
  DEFAULT_SIGNATORY,
  parseSentences,
} from "./data";
import { Signature } from "./signature";
import type { ManifestoScrollProps } from "./types";
import { HEAD_SPAN, HIGHLIGHT, Word } from "./word";

/** Reading head position when scrolling starts, in word units. */
const HEAD_START = 4.5;
/** Progress fraction by which every sentence has locked. */
const READ_END = 0.8;

export function ManifestoScroll({
  sentences = DEFAULT_SENTENCES,
  signatory = DEFAULT_SIGNATORY,
  scroll = "container",
  length = 3.6,
  onLockedChange,
  labels: labelOverrides,
  className = "",
}: ManifestoScrollProps) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const reduced = useReducedMotion() ?? false;
  const rootRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  const parsed = useMemo(() => parseSentences(sentences), [sentences]);
  const wordCount = parsed.reduce((sum, s) => sum + s.words.length, 0);

  const containerScroll = useScroll({ container: viewportRef });
  const pageScroll = useScroll({
    target: rootRef,
    offset: ["start start", "end end"],
  });
  const rawProgress =
    scroll === "page" ? pageScroll.scrollYProgress : containerScroll.scrollYProgress;
  const progress = useSpring(rawProgress, { stiffness: 90, damping: 24, mass: 0.6 });

  const head = useTransform(progress, (p) => {
    const read = Math.min(Math.max(p, 0), READ_END) / READ_END;
    return HEAD_START + (wordCount + 2.2 - HEAD_START) * read;
  });

  const [lockedCount, setLockedCount] = useState(0);
  useMotionValueEvent(head, "change", (h) => {
    const count = parsed.filter((s) => h >= s.endIndex + HEAD_SPAN).length;
    setLockedCount((prev) => {
      if (prev !== count) onLockedChange?.(count);
      return count;
    });
  });

  const page = scroll === "page";
  const frame = (
    <div
      className="relative h-full overflow-hidden"
      style={page ? undefined : { height: "clamp(540px, 86dvh, 860px)" }}
    >
      <div className="grid h-full items-center">
        <div className="mx-auto grid w-full max-w-[800px] gap-[clamp(28px,5cqw,48px)] p-[max(28px,7cqw)] pe-[max(40px,7cqw)]">
          <p className="font-[family-name:var(--font-display)] text-[clamp(20px,5cqw,32px)] leading-[1.16] font-medium tracking-[-0.03em] text-pretty text-foreground">
            {parsed.map((sentence, si) => (
              <span key={si}>
                {sentence.words.map((word) => (
                  <Word
                    key={word.index}
                    word={word}
                    head={head}
                    locked={si < lockedCount}
                    reduced={reduced}
                    trailingSpace={word.index < wordCount - 1}
                  />
                ))}
              </span>
            ))}
          </p>
          <Signature progress={progress} signatory={signatory} signedLabel={labels.signed} />
        </div>
      </div>
      <span
        aria-hidden="true"
        className="absolute top-1/2 end-[clamp(12px,2.4cqw,24px)] block h-12 w-[2px] -translate-y-1/2 rounded-[1px] bg-border @min-[481px]:h-[72px]"
      >
        <motion.span
          className="absolute inset-0 block origin-top"
          style={{ scaleY: progress, backgroundColor: HIGHLIGHT }}
        />
      </span>
    </div>
  );

  const track = (
    <div className="relative" style={{ height: page ? "100%" : `${length * 100}%` }}>
      <div
        className="sticky top-0"
        style={{ height: page ? "100dvh" : "clamp(540px, 86dvh, 860px)" }}
      >
        {frame}
      </div>
    </div>
  );

  return (
    <section
      ref={rootRef}
      aria-label={labels.region}
      className={`@container relative w-full max-w-full text-foreground ${className}`}
      style={page ? { height: `${length * 100}dvh` } : undefined}
    >
      {page ? (
        <div className="h-full rounded-[24px] bg-surface shadow-[inset_0_0_0_1px_var(--border)]">
          {track}
        </div>
      ) : (
        <div
          ref={viewportRef}
          role="region"
          aria-label={labels.scrollRegion}
          tabIndex={0}
          className="relative overflow-y-auto rounded-[24px] bg-surface shadow-[inset_0_0_0_1px_var(--border)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ height: "clamp(540px, 86dvh, 860px)" }}
        >
          {track}
        </div>
      )}
    </section>
  );
}
