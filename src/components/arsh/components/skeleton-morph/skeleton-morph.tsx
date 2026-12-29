import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { MorphContext } from "./morph-block";
import type { SkeletonMorphProps } from "./types";

export { MorphBlock } from "./morph-block";
export type { MorphBlockElement, MorphBlockProps, SkeletonMorphProps } from "./types";

/**
 * A loading region whose skeleton blocks become the real content. It marks
 * itself busy while loading and eases to the new height when blocks change
 * size, so the card border never jumps.
 */
export function SkeletonMorph({
  loading,
  children,
  stagger = 0.04,
  loadingLabel = "Loading",
  as: Tag = "div",
  className,
  style,
}: SkeletonMorphProps) {
  const reduced = useReducedMotion();
  const counter = useRef(0);
  const register = useCallback(() => counter.current++, []);
  const value = useMemo(
    () => ({ loading, stagger, register }),
    [loading, stagger, register],
  );

  const innerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | "auto">("auto");
  const [clipping, setClipping] = useState(false);
  const measured = useRef<number | null>(null);

  useEffect(() => {
    const inner = innerRef.current;
    if (!inner) return;
    const observer = new ResizeObserver(() => {
      const next = inner.offsetHeight;
      if (measured.current === null) {
        measured.current = next;
        return;
      }
      if (next !== measured.current) {
        const previous = measured.current;
        measured.current = next;
        if (reduced) {
          setHeight("auto");
          setClipping(false);
        } else {
          setClipping(true);
          setHeight(previous);
          requestAnimationFrame(() => setHeight(next));
        }
      }
    });
    observer.observe(inner);
    return () => observer.disconnect();
  }, [reduced]);

  const Root = Tag as "div";
  return (
    <MorphContext.Provider value={value}>
      <Root aria-busy={loading || undefined} className={className} style={style}>
        <span role="status" className="sr-only">
          {loading ? loadingLabel : ""}
        </span>
        <motion.div
          animate={{ height }}
          transition={pickTransition(reduced, motionTokens.spring.smooth)}
          style={{ overflow: clipping ? "hidden" : undefined }}
          onAnimationComplete={() => {
            setClipping(false);
            setHeight("auto");
          }}
        >
          <div ref={innerRef}>{children}</div>
        </motion.div>
      </Root>
    </MorphContext.Provider>
  );
}
