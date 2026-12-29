import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import {
  flatten,
  interpolate,
  shareText,
  targetLayout,
  type ArcState,
  type FlatNode,
} from "./geometry";
import { SunburstRing } from "./ring";
import { Breadcrumb, ChartTooltip, HiddenTable, Legend, RollingValue } from "./parts";
import { DEFAULT_LABELS, type SunburstProps } from "./types";

export function Sunburst(props: SunburstProps) {
  const {
    data,
    label,
    formatValue,
    depth = 3,
    size = 340,
    legend = true,
    emptyLabel = "No data yet",
    className,
  } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const format = formatValue ?? ((value: number) => value.toLocaleString());
  const reduced = useReducedMotion() ?? false;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { root, nodes, byId } = useMemo(() => flatten(data), [data]);
  const [internalFocus, setInternalFocus] = useState(props.defaultFocus ?? data.id);
  const focusId = props.focus ?? internalFocus;
  const focus = byId.get(focusId) ?? root;
  const [activeId, setActiveId] = useState<string | null>(null);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);
  const figureRef = useRef<HTMLElement>(null);
  const [figWidth, setFigWidth] = useState(0);

  useEffect(() => {
    const el = figureRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setFigWidth(entry?.contentRect.width ?? 0));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const wide = figWidth >= 640;
  const available = wide && legend ? figWidth - 344 : figWidth || size;
  const diameter = Math.max(220, Math.min(size, available || size));
  const radius = diameter / 2 - 1.5;
  const target = useMemo(
    () => targetLayout(root, nodes, focus, Math.max(1, depth), radius),
    [root, nodes, focus, depth, radius],
  );
  const [displayed, setDisplayed] = useState<Map<string, ArcState>>(() =>
    interpolate(target, target, 0),
  );
  const displayedRef = useRef(displayed);
  const firstRef = useRef(true);

  useEffect(() => {
    const from = firstRef.current
      ? new Map(
          [...target].map(([id, arc]) => [
            id,
            { ...arc, end: arc.start, inner: radius / 3, outer: radius / 3, opacity: 0 },
          ]),
        )
      : displayedRef.current;
    firstRef.current = false;
    if (reduced) {
      displayedRef.current = target;
      setDisplayed(target);
      return;
    }
    const controls = animate(0, 1, {
      type: "spring",
      stiffness: 150,
      damping: 24,
      mass: 1,
      onUpdate: (t) => {
        const next = interpolate(from, target, t);
        displayedRef.current = next;
        setDisplayed(next);
      },
      onComplete: () => {
        displayedRef.current = target;
        setDisplayed(target);
      },
    });
    return () => controls.stop();
  }, [target, reduced, radius]);

  const zoom = (id: string) => {
    if (id === focus.node.id) return;
    if (props.focus === undefined) setInternalFocus(id);
    props.onFocusChange?.(id);
    setActiveId(null);
    setHighlightId(null);
  };
  const active = activeId ? byId.get(activeId) : undefined;
  const highlighted = highlightId ? byId.get(highlightId) : undefined;
  const centre = active ?? highlighted ?? focus;
  // Reference hover fade: only the hovered segment stays saturated; every
  // other arc — descendants included — dims and its label fades with it.
  const dimmed = (node: FlatNode) => (active ? node !== active : false);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const rtl = figureRef.current?.closest('[dir="rtl"]') !== null;
    const current = highlighted ?? focus.children[0];
    if (!current) return;
    const siblings = current.parent?.children ?? [];
    const at = siblings.indexOf(current);
    const move = (node: FlatNode | undefined) => {
      if (node) setHighlightId(node.node.id);
    };
    if (event.key === "ArrowRight") move(siblings[(at + (rtl ? -1 : 1) + siblings.length) % siblings.length]);
    else if (event.key === "ArrowLeft") move(siblings[(at + (rtl ? 1 : -1) + siblings.length) % siblings.length]);
    else if (event.key === "ArrowDown") move(current.children[0]);
    else if (event.key === "ArrowUp") move(current.parent && current.parent !== focus ? current.parent : undefined);
    else if (event.key === "Enter" || event.key === " ") zoom(current.node.id);
    else if (event.key === "Escape" || event.key === "Backspace") {
      if (focus.parent) zoom(focus.parent.node.id);
    } else return;
    event.preventDefault();
  };

  const tipStyle: React.CSSProperties = pointer
    ? {
        insetInlineStart: Math.min(Math.max(8, pointer.x - 75), Math.max(8, diameter - 166)),
        top: Math.max(8, pointer.y - 92),
      }
    : { insetInlineStart: (diameter * 64) / 340, top: (diameter * 28) / 340 };

  return (
    <figure ref={figureRef} aria-label={label} className={`@container flex w-full min-w-0 flex-col gap-4 ${className ?? ""}`}>
      <Breadcrumb path={focus.path} label={label} onZoom={zoom} />
      <div className="flex flex-col items-center gap-5 @min-[640px]:flex-row @min-[640px]:justify-center @min-[640px]:gap-6">
        <div className="relative shrink-0" style={{ width: diameter, height: diameter }}>
          <div
            role="group"
            tabIndex={0}
            aria-label={label}
            aria-describedby={`sunburst-keys-${uid}`}
            onKeyDown={onKeyDown}
            onFocus={() => setHighlightId((id) => id ?? focus.children[0]?.node.id ?? null)}
            onBlur={() => setHighlightId(null)}
            onMouseLeave={() => {
              setActiveId(null);
              setPointer(null);
            }}
            className="rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <SunburstRing
              nodes={nodes}
              displayed={displayed}
              diameter={diameter}
              uid={uid}
              dimmed={dimmed}
              onActive={(id, x, y) => {
                setActiveId(id);
                setPointer({ x, y });
              }}
              onZoom={zoom}
            />
          </div>
          <button
            type="button"
            aria-label={focus.node.label}
            onClick={() => focus.parent && zoom(focus.parent.node.id)}
            className="absolute grid cursor-pointer place-items-center rounded-full px-2 text-center outline-none focus-visible:outline-2 focus-visible:outline-accent"
            style={{
              width: diameter / 3,
              height: diameter / 3,
              insetInlineStart: diameter / 3,
              top: diameter / 3,
            }}
          >
            <span className="grid justify-items-center gap-0.5">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={centre.node.id}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 5, filter: "blur(3px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -5, filter: "blur(3px)" }}
                  transition={pickTransition(reduced, motionTokens.spring.smooth)}
                  className="grid justify-items-center gap-0.5"
                >
                  <span className="max-w-full truncate text-xs leading-[1.45] text-secondary">
                    <bdi>{centre.node.label}</bdi>
                  </span>
                  <span className="text-xl font-medium leading-[1.25] text-foreground">
                    {root.value > 0 ? <RollingValue text={format(centre.value)} reduced={reduced} /> : emptyLabel}
                  </span>
                  <span className="text-xs leading-[1.45] text-muted">
                    {centre === root ? (
                      <>
                        <bdi dir="ltr">{root.children.length} {labels.groups}</bdi>
                      </>
                    ) : (
                      <>
                        <bdi dir="ltr">{shareText(centre.value, root.value)}</bdi> {labels.ofTotal}
                      </>
                    )}
                  </span>
                </motion.span>
              </AnimatePresence>
            </span>
          </button>
          <AnimatePresence>
            {active && active !== focus ? (
              <ChartTooltip key="tip" node={active} total={root.value} format={format} labels={labels} style={tipStyle} />
            ) : null}
          </AnimatePresence>
        </div>
        {legend && focus.children.length ? (
          <Legend
            focus={focus}
            activeId={activeId}
            format={format}
            labels={labels}
            reduced={reduced}
            onActive={(id) => {
              setActiveId(id);
              setPointer(null);
            }}
            onZoom={zoom}
          />
        ) : null}
      </div>
      <p id={`sunburst-keys-${uid}`} className="sr-only">
        {labels.instructions}
      </p>
      <p aria-live="polite" className="sr-only">
        {highlighted
          ? `${highlighted.path.map((p) => p.node.label).join(", ")}, ${format(highlighted.value)}, ${shareText(highlighted.value, highlighted.parent?.value ?? 0)} of ${highlighted.parent?.node.label ?? ""}`
          : ""}
      </p>
      <HiddenTable nodes={nodes} label={label} format={format} labels={labels} />
    </figure>
  );
}
