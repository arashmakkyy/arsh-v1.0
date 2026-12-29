import { useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { labelIndent } from "./geometry";
import { useToc } from "./use-toc";
import { DEFAULT_LABELS, type TocProgressProps } from "./types";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";

const ACCENT =
  "light-dark(var(--toc-accent, var(--accent)), oklch(from var(--toc-accent, var(--accent)) max(l, 0.72) calc(c * 0.94) h))";
const UPCOMING =
  "light-dark(color-mix(in oklab, var(--text-secondary) 55%, var(--text-muted)), color-mix(in oklab, var(--text-secondary) 25%, var(--text-muted)))";

export function TocProgress(props: TocProgressProps) {
  const {
    items,
    title = "On this page",
    showTimeLeft = true,
    label = "On this page",
    activeId,
    className,
    style,
  } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const reduced = useReducedMotion();
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const { bodyRef, rowRefs, geo, fillDash, fillOpacity, markerX, markerY, activeIndex, time, navigate } =
    useToc(props);

  const controlledIndex = activeId ? items.findIndex((i) => i.id === activeId) : -1;
  const current = controlledIndex >= 0 ? controlledIndex : activeIndex;
  const timeText = time
    ? time.finished
      ? labels.finished
      : labels.minutesLeft.replace("{minutes}", String(time.minutes))
    : null;

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    let next: number | null = null;
    if (event.key === "ArrowDown") next = Math.min(items.length - 1, index + 1);
    else if (event.key === "ArrowUp") next = Math.max(0, index - 1);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = items.length - 1;
    if (next !== null) {
      event.preventDefault();
      linkRefs.current[next]?.focus();
    }
  };

  return (
    <nav
      aria-label={title || label}
      className={`text-[13px] leading-[18.85px] tracking-[-0.005em] text-foreground ${className ?? ""}`}
      style={style}
    >
      {(title || showTimeLeft) && (
        <div className="flex items-baseline justify-between gap-3 ps-[2px]">
          {title ? <p className="font-medium">{title}</p> : <span />}
          {showTimeLeft && timeText && (
            <span
              className="relative shrink-0 text-xs leading-[17.4px]"
              style={{ color: time?.finished ? "var(--text-secondary)" : UPCOMING }}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={timeText}
                  className="flex items-center gap-1 whitespace-nowrap"
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8, filter: "blur(3px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8, filter: "blur(3px)" }}
                  transition={pickTransition(reduced, motionTokens.spring.snappy)}
                >
                  {time?.finished && (
                    <Check
                      size={16}
                      strokeWidth={1.6}
                      aria-hidden="true"
                      className="text-[color:var(--tone-green)]"
                    />
                  )}
                  <bdi dir="ltr">{timeText}</bdi>
                </motion.span>
              </AnimatePresence>
            </span>
          )}
        </div>
      )}
      <div ref={bodyRef} className="relative mt-2.5">
        {geo && (
          <svg
            aria-hidden="true"
            focusable="false"
            width={geo.width}
            height={geo.height}
            viewBox={`0 0 ${geo.width} ${geo.height}`}
            className="pointer-events-none absolute start-0 top-0"
          >
            <path
              d={geo.path}
              fill="none"
              stroke="var(--control-track)"
              strokeWidth={1.5}
              strokeLinecap="round"
            />
            <motion.path
              d={geo.path}
              fill="none"
              stroke={ACCENT}
              strokeWidth={2}
              strokeLinecap="round"
              style={{ strokeDasharray: fillDash, opacity: fillOpacity }}
            />
            <motion.g style={{ x: markerX, y: markerY }}>
              <circle r={3.5} fill={ACCENT} />
            </motion.g>
          </svg>
        )}
        <ol className="relative">
          {items.map((item, index) => {
            const state = index === current ? "current" : index < current ? "read" : "upcoming";
            return (
              <li
                key={item.id}
                ref={(el) => {
                  rowRefs.current[index] = el;
                }}
              >
                <a
                  ref={(el) => {
                    linkRefs.current[index] = el;
                  }}
                  href={`#${item.id}`}
                  aria-current={state === "current" ? "location" : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    navigate(item, index);
                  }}
                  onKeyDown={(event) => onKeyDown(event, index)}
                  className="block rounded-[10px] py-1 pe-2 transition-[color,background-color] duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-foreground focus-visible:bg-surface-muted focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
                  style={{
                    paddingInlineStart: labelIndent(item.level ?? 1),
                    fontWeight: state === "current" ? 500 : 400,
                    color:
                      state === "current"
                        ? ACCENT
                        : state === "read"
                          ? "var(--text-secondary)"
                          : UPCOMING,
                  }}
                >
                  <bdi>{item.label}</bdi>
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
