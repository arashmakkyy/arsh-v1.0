import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { useReducedMotion } from "motion/react";
import {
  measureLabelGutter,
  type Layout,
  type NodeGeom,
} from "./layout";
import type { Focus } from "./trace";
import { handleKeys, tipPointFor } from "./keyboard";
import { ParticleEngine } from "./particles";
import {
  describeFocus,
  FlowToggle,
  SrTable,
  StageLabels,
  type TooltipData,
} from "./parts";
import { Plot } from "./plot";
import { DEFAULT_LABELS, type SankeyFlowProps } from "./types";
import { useSankey } from "./use-sankey";

const defaultFormat = (value: number) =>
  new Intl.NumberFormat("en-US").format(Math.round(value));

export function SankeyFlow(props: SankeyFlowProps) {
  const {
    nodes,
    links,
    label,
    columns,
    unit = "",
    totalLabel = "the total",
    formatValue = defaultFormat,
    height = 340,
    particleToggle = true,
    emptyLabel = "No flows yet",
    className,
  } = props;
  const labels = { ...DEFAULT_LABELS, ...props.labels };
  const reduced = useReducedMotion() ?? false;
  const [particlesState, setParticlesState] = useState(
    props.defaultParticles ?? true,
  );
  const particlesOn = props.particles ?? particlesState;
  const [tip, setTip] = useState<{ data: TooltipData; x: number; y: number } | null>(
    null,
  );
  const [announcement, setAnnouncement] = useState("");
  const pinnedRef = useRef(false);
  const focusRef = useRef<Focus | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<ParticleEngine | null>(null);

  const labelGutter = useMemo(
    () => measureLabelGutter(nodes, links, formatValue),
    [nodes, links, formatValue],
  );

  const s = useSankey(nodes, links, height, labelGutter, reduced);
  const { layout, geom, rtl, upright, plotHeight } = s;
  const empty = !layout || layout.links.length === 0;
  const showToggle = particleToggle && !reduced;
  const stageRow = columns?.length && !upright ? 32 : 0;

  const announce = (focus: Focus, lay: Layout) => {
    const data = describeFocus(focus, lay, labels, unit, totalLabel, formatValue);
    const rows = data.rows?.map((r) => `${r.pct} ${r.label}`).join(", ");
    setAnnouncement(
      `${data.title}, ${data.valueLine}. ${data.sub ?? ""}${rows ? `. ${rows}` : ""}`,
    );
  };

  const activate = (focus: Focus | null, at?: { x: number; y: number }) => {
    focusRef.current = focus;
    s.setFocus(focus);
    if (!focus || !layout) {
      setTip(null);
      return;
    }
    announce(focus, layout);
    if (at) setTip({ data: describeFocus(focus, layout, labels, unit, totalLabel, formatValue), x: at.x, y: at.y });
  };

  // Particles.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !layout || reduced) return;
    engineRef.current ??= new ParticleEngine(canvas);
    const engine = engineRef.current;
    engine.setScene({
      layout,
      rtl,
      traced: s.trace ? new Set(s.trace.linkAmount.keys()) : null,
      hueIndex: s.trace?.hueIndex ?? 0,
    });
    if (particlesOn && s.visible) engine.start();
    else {
      engine.stop();
      if (!particlesOn) engine.clear();
    }
    return () => engine.stop();
  }, [layout, rtl, s.trace, particlesOn, s.visible, reduced]);

  const plotPoint = (event: PointerEvent) => {
    const rect = (event.currentTarget as Element)
      .closest("[data-plot]")!
      .getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const onHover = (focus: Focus) => (event: PointerEvent) => {
    if (event.pointerType === "touch" || pinnedRef.current) return;
    activate(focus, plotPoint(event));
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerType === "touch" || !focusRef.current || !layout) return;
    setTip({
      data: describeFocus(focusRef.current, layout, labels, unit, totalLabel, formatValue),
      ...plotPoint(event),
    });
  };
  const onTap = (focus: Focus) => (event: PointerEvent) => {
    if (event.pointerType !== "touch") return;
    const same = JSON.stringify(s.focus) === JSON.stringify(focus);
    pinnedRef.current = !same;
    activate(same ? null : focus, plotPoint(event));
  };

  const nodeTipPoint = (node: NodeGeom) =>
    tipPointFor(node, layout, geom, rtl, upright);
  const onKeyDown = (event: KeyboardEvent) =>
    handleKeys(event, {
      layout,
      empty,
      focus: s.focus,
      upright,
      rtl,
      activate: (focus, at) => {
        pinnedRef.current = false;
        activate(focus, at);
      },
      tipPoint: nodeTipPoint,
      clear: () => {
        pinnedRef.current = false;
        activate(null);
      },
    });

  const toggleParticles = () => {
    const next = !particlesOn;
    setParticlesState(next);
    props.onParticlesChange?.(next);
  };

  const dimmed = s.trace != null && s.pour > 0.02;
  const pitch = layout && layout.columns > 1
    ? Math.abs(layout.colMain[1]! - layout.colMain[0]!)
    : 0;

  return (
    <figure
      ref={(el) => {
        s.figureRef.current = el;
        if (typeof props.ref === "function") props.ref(el);
        else if (props.ref) props.ref.current = el;
      }}
      className={`relative m-0 w-full ${className ?? ""}`}
    >
      {stageRow && layout ? (
        <StageLabels layout={layout} rtl={rtl} columns={columns!} pitch={pitch} />
      ) : null}
      <div
        data-plot
        role="group"
        tabIndex={empty ? -1 : 0}
        aria-label={`${label}. ${labels.keyboardHint}`}
        onKeyDown={onKeyDown}
        onPointerMove={onMove}
        onPointerLeave={() => {
          if (!pinnedRef.current) activate(null);
        }}
        onBlur={() => activate(null)}
        onFocus={() => {
          if (layout && !s.focus && !empty) {
            const first = layout.nodes.find((n) => n.column === 0);
            if (first) activate({ type: "node", id: first.id }, nodeTipPoint(first));
          }
        }}
        className="relative w-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        style={{ height: plotHeight }}
      >
        {empty ? (
          <p className="absolute inset-0 grid place-items-center text-sm text-muted">
            {emptyLabel}
          </p>
        ) : layout && geom ? (
          <Plot
            layout={layout}
            geom={geom}
            rtl={rtl}
            upright={upright}
            plotHeight={plotHeight}
            trace={s.trace}
            pour={s.pour}
            dimmed={dimmed}
            tip={tip}
            focus={s.focus}
            formatValue={formatValue}
            canvasRef={canvasRef}
            onHover={onHover}
            onTap={onTap}
          />
        ) : null}
      </div>
      {showToggle ? (
        <div className="mt-3 flex justify-end">
          <FlowToggle on={particlesOn} label={labels.flow} onToggle={toggleParticles} />
        </div>
      ) : null}
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
      {layout && !empty ? (
        <SrTable
          layout={layout}
          label={label}
          unit={unit}
          labels={labels}
          format={formatValue}
        />
      ) : null}
    </figure>
  );
}

export default SankeyFlow;
