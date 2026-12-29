import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { motion, useReducedMotion } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";
import type { MorphBlockProps } from "./types";

export interface MorphContextValue {
  loading: boolean;
  stagger: number;
  register: () => number;
}

export const MorphContext = createContext<MorphContextValue>({
  loading: false,
  stagger: 0.04,
  register: () => 0,
});

/** Critically damped stretch: the placeholder grows into the content box. */
const STRETCH = { type: "spring", stiffness: 190, damping: 27.6, mass: 1 } as const;

type Phase = "skeleton" | "resolving" | "done";

function Placeholder({
  radius,
  lines,
  lineHeight,
  pulsing,
}: {
  radius: number | string;
  lines?: number;
  lineHeight: number;
  pulsing: boolean;
}) {
  const reduced = useReducedMotion();
  const pulse =
    pulsing && !reduced
      ? { animate: { opacity: [1, 0.62, 1] }, transition: { duration: 1.4, repeat: Infinity, ease: "easeInOut" as const } }
      : { animate: { opacity: 1 } };
  const fill =
    "bg-[color-mix(in_oklab,var(--foreground)_5%,var(--surface))]";
  if (lines) {
    return (
      <span aria-hidden="true" className="block h-full w-full">
        {Array.from({ length: lines }, (_, i) => (
          <span
            key={i}
            className="flex items-center"
            style={{ height: lineHeight }}
          >
            <motion.span
              {...pulse}
              className={`block rounded-full ${fill}`}
              style={{
                height: Math.max(6, lineHeight - 8),
                width: lines > 1 && i === lines - 1 ? "64%" : "100%",
              }}
            />
          </span>
        ))}
      </span>
    );
  }
  return (
    <motion.span
      {...pulse}
      aria-hidden="true"
      className={`block h-full w-full ${fill}`}
      style={{ borderRadius: radius }}
    />
  );
}

export function MorphBlock({
  children,
  width = "100%",
  height,
  radius = 6,
  lines,
  lineHeight = 20,
  as: Tag = "div",
  className,
  style,
}: MorphBlockProps) {
  const { loading, stagger, register } = useContext(MorphContext);
  const reduced = useReducedMotion();
  const [index] = useState(register);
  const [phase, setPhase] = useState<Phase>(loading ? "skeleton" : "done");
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const contentRef = useRef<HTMLSpanElement>(null);
  const wasLoading = useRef(loading);

  const skeletonHeight = height ?? (lines ? lines * lineHeight : 12);
  const corner = radius === "circle" ? 9999 : radius;

  useEffect(() => {
    if (loading) {
      wasLoading.current = true;
      setPhase("skeleton");
      setBox(null);
      return;
    }
    if (!wasLoading.current) return;
    wasLoading.current = false;
    const delay = reduced ? 0 : index * stagger * 1000;
    const timer = window.setTimeout(() => setPhase("resolving"), delay);
    return () => window.clearTimeout(timer);
  }, [loading, index, stagger, reduced]);

  useLayoutEffect(() => {
    if (phase !== "resolving" || !contentRef.current) return;
    const r = contentRef.current.getBoundingClientRect();
    setBox({ w: r.width, h: r.height });
  }, [phase]);

  const Element = Tag as "div";

  if (phase === "skeleton") {
    return (
      <Element
        data-state="skeleton"
        className={className}
        style={{ ...style, width, height: skeletonHeight }}
      >
        <Placeholder radius={corner} lines={lines} lineHeight={lineHeight} pulsing />
      </Element>
    );
  }

  if (phase === "done") {
    return (
      <Element data-state="done" className={className} style={style}>
        {children}
      </Element>
    );
  }

  const fromW = typeof width === "number" ? width : undefined;
  const fromH = typeof skeletonHeight === "number" ? skeletonHeight : undefined;
  return (
    <Element
      data-state="resolving"
      className={`relative ${className ?? ""}`}
      style={style}
    >
      <motion.span
        ref={contentRef}
        className="block"
        initial={reduced ? { opacity: 0 } : { opacity: 0.55, filter: "blur(4px)" }}
        animate={reduced ? { opacity: 1 } : { opacity: 1, filter: "blur(0px)" }}
        transition={reduced ? motionTokens.reduced.fade : STRETCH}
      >
        {children}
      </motion.span>
      {box ? (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute start-0 top-0 block overflow-hidden"
          initial={{
            width: fromW ?? box.w,
            height: fromH ?? box.h,
            opacity: 1,
          }}
          animate={{ width: box.w, height: box.h, opacity: 0 }}
          transition={reduced ? motionTokens.reduced.fade : STRETCH}
          onAnimationComplete={() => setPhase("done")}
        >
          <Placeholder radius={corner} lines={lines} lineHeight={lineHeight} pulsing={false} />
        </motion.span>
      ) : null}
    </Element>
  );
}
