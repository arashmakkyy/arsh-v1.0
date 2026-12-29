import { useEffect, useId, useMemo, useRef, useState } from "react";
import { MeshFooter } from "./footer";
import { cssFallback, exportCss, exportPng } from "./gl";
import { useMeshLoop } from "./use-mesh-loop";
import { Inspector } from "./inspector";
import { MeshHandles } from "./handles";
import {
  clamp, DEFAULT_PALETTE, DEFAULT_POINTS, nameFor,
  type GradientMeshProps, type GradientMeshValue, type MeshPoint,
} from "./types";

type Pt = Required<MeshPoint>;
let seq = 0;
const norm = (pts: MeshPoint[], palette = DEFAULT_PALETTE): Pt[] =>
  pts.slice(0, 8).map((p) => ({
    id: p.id ?? `pt-${++seq}`,
    name: p.name ?? nameFor(p.color, palette),
    color: p.color, x: clamp(p.x, 0, 1), y: clamp(p.y, 0, 1),
    spread: clamp(p.spread ?? 0.55, 0.15, 1.2),
  }));

export function GradientMesh(props: GradientMeshProps) {
  const {
    palette = DEFAULT_PALETTE, speed = 1, paused = false,
    maxPoints = 8, accent, label = "Gradient mesh", mode = "editor",
    hint = "Drag a point to move it. Double click to add one.",
    onChange, onExport, className, style,
  } = props;
  const bg = mode === "background";
  const [points, setPoints] = useState<Pt[]>(() => norm(props.points ?? DEFAULT_POINTS, palette));
  const [base, setBase] = useState(props.base ?? "#f8efe4");
  const [grain, setGrain] = useState(props.grain ?? 0.3);
  const [animate, setAnimate] = useState(props.animate ?? true);
  const [selected, setSelected] = useState<string | "base">(
    () => points[Math.min(2, points.length - 1)]?.id ?? "base",
  );
  const [edited, setEdited] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "done" | "failed">("idle");
  const [saveState, setSaveState] = useState<"idle" | "done" | "failed">("idle");
  const [glOk, setGlOk] = useState(true);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const ellipseRef = useRef<SVGEllipseElement>(null);
  const handleRefs = useRef(new Map<string, HTMLButtonElement>());
  const stateRef = useRef({ points, base, grain, animate, selected });
  stateRef.current = { points, base, grain, animate, selected };
  const dragRef = useRef<string | null>(null);
  const helpId = useId();
  const reduced = useMemo(
    () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  // background mode follows props live
  useEffect(() => {
    if (!bg) return;
    if (props.points) setPoints((prev) => norm(props.points!.map((p, i) => ({ ...p, id: prev[i]?.id ?? p.id })), palette));
    if (props.base) setBase(props.base);
    if (props.grain !== undefined) setGrain(props.grain);
    if (props.animate !== undefined) setAnimate(props.animate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bg, props.points, props.base, props.grain, props.animate]);

  const value = (pts = points, b = base, g = grain, a = animate): GradientMeshValue =>
    ({ base: b, grain: g, animate: a, points: pts });
  const commit = (pts: Pt[], b = base, g = grain, a = animate) => {
    setEdited(true);
    onChange?.(value(pts, b, g, a));
  };

  useMeshLoop({
    canvasRef, stageRef, ellipseRef, handleRefs, stateRef, dragRef,
    paused, speed, reduced,
    onGl: setGlOk,
    onSize: (w, h) => setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h })),
  });

  const selPoint = points.find((p) => p.id === selected);
  const currentColor = selPoint?.color ?? base;
  const updatePoint = (id: string, patch: Partial<Pt>, announceIt?: string) => {
    const next = points.map((p) => (p.id === id ? { ...p, ...patch } : p));
    setPoints(next);
    commit(next);
    if (announceIt) setAnnounce(announceIt);
  };
  const addPoint = (x = 0.5, y = 0.5) => {
    if (points.length >= clamp(maxPoints, 2, 8)) return;
    const sw = palette[points.length % palette.length]!;
    const pt: Pt = { id: `pt-${++seq}`, name: sw.name, color: sw.color, x, y, spread: 0.55 };
    const next = [...points, pt];
    setPoints(next);
    setSelected(pt.id);
    commit(next);
    setAnnounce(`Added point ${next.length}, ${sw.name}`);
  };
  const removePoint = (id: string) => {
    if (points.length <= 2) return;
    const idx = points.findIndex((p) => p.id === id);
    const next = points.filter((p) => p.id !== id);
    setPoints(next);
    const neighbour = next[Math.min(idx, next.length - 1)]!;
    setSelected(neighbour.id);
    commit(next);
    setAnnounce(`Removed point ${idx + 1}`);
    requestAnimationFrame(() => handleRefs.current.get(neighbour.id)?.focus());
  };
  const pickColor = (color: string, name: string) => {
    if (selPoint) updatePoint(selPoint.id, { color, name });
    else { setBase(color); commit(points, color); }
  };
  const randomize = () => {
    const schemes = [
      ["#1545ff", "#cff8ff", "#7669ff", "#062078", "#29ccff"],
      ["#ff5f3a", "#ffb259", "#f4719b", "#7669ff", "#f8efe4"],
      ["#0b3d2e", "#2fbf71", "#b8e986", "#f4d35e", "#ee964b"],
      ["#10142c", "#7669ff", "#f4719b", "#ffb259", "#cff8ff"],
    ];
    const scheme = schemes[Math.floor(Math.random() * schemes.length)]!;
    const count = 3 + Math.floor(Math.random() * 4);
    const next = Array.from({ length: count }, (_, i) => {
      const color = scheme[i % scheme.length]!;
      return {
        id: points[i]?.id ?? `pt-${++seq}`, name: nameFor(color, palette), color,
        x: 0.08 + Math.random() * 0.84, y: 0.1 + Math.random() * 0.8,
        spread: 0.4 + Math.random() * 0.4,
      };
    });
    const newBase = scheme[1]!;
    const newGrain = Math.round(Math.random() * 50) / 100;
    setPoints(next); setBase(newBase); setGrain(newGrain);
    setSelected(next[Math.min(2, next.length - 1)]!.id);
    commit(next, newBase, newGrain);
    setAnnounce("Randomized the mesh");
  };
  const doCopy = async () => {
    const css = exportCss(value(), speed);
    try {
      await navigator.clipboard.writeText(css);
      setCopyState("done"); setAnnounce("CSS copied");
    } catch { setCopyState("failed"); setAnnounce("Copy failed"); }
    onExport?.("css", css);
    setTimeout(() => setCopyState("idle"), 2000);
  };
  const doSave = async () => {
    const blob = await exportPng(value());
    if (!blob) { setSaveState("failed"); setAnnounce("Save failed"); return; }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "gradient-mesh.png"; a.click();
    URL.revokeObjectURL(url);
    setSaveState("done"); setAnnounce("PNG saved");
    onExport?.("png", blob);
    setTimeout(() => setSaveState("idle"), 2000);
  };

  const stage = (
    <div
      ref={stageRef}
      className={bg ? "absolute inset-0 overflow-hidden" : "relative aspect-video overflow-hidden rounded-2xl @max-[640px]:aspect-square"}
      onDoubleClick={(e) => {
        if (bg) return;
        const r = stageRef.current!.getBoundingClientRect();
        addPoint(clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1));
      }}
    >
      <div aria-hidden className="absolute inset-0" style={{ background: cssFallback(points, base) }} />
      <canvas
        ref={canvasRef}
        role={bg ? undefined : "img"}
        aria-hidden={bg || undefined}
        aria-label={bg ? undefined : `Mesh gradient of ${points.map((p) => p.name).join(", ")} on ${nameFor(base, palette)}, ${Math.round(grain * 100)}% grain`}
        className="absolute inset-0 h-full w-full"
      />
      {!bg && (
        <>
          <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full">
            {selPoint && (
              <ellipse ref={ellipseRef} fill="none" stroke="white" strokeWidth={1}
                strokeDasharray="3 5" opacity={0.85} vectorEffect="non-scaling-stroke" />
            )}
          </svg>
          <MeshHandles
            points={points} selected={selected} size={size} helpId={helpId}
            accent={accent} stageRef={stageRef} handleRefs={handleRefs}
            dragRef={dragRef} onSelect={setSelected}
            onMove={(id, x, y) => setPoints((prev) => prev.map((q) => (q.id === id ? { ...q, x, y } : q)))}
            onDrop={(i) => { commit(stateRef.current.points); setAnnounce(`Point ${i + 1} moved`); }}
            onUpdate={updatePoint} onRemove={removePoint}
            onEscape={() => setSelected("base")}
          />
          {hint && !edited && (
            <p className="pointer-events-none absolute start-3 top-3 rounded-full border border-foreground/10 bg-white/70 px-3 py-1.5 text-xs text-text-secondary shadow-[inset_0_1px_0_oklch(1_0_0/0.55)] backdrop-blur-[18px] backdrop-saturate-[1.6] dark:bg-[oklch(0.22_0_0/0.72)] @max-[640px]:rounded-[14px]">
              <bdi>{hint}</bdi>
            </p>
          )}
        </>
      )}
    </div>
  );

  if (bg) {
    return (
      <div aria-hidden className={`relative h-full w-full overflow-hidden ${className ?? ""}`} style={style}>
        {stage}
      </div>
    );
  }
  return (
    <div
      role="group"
      aria-label={label}
      className={`@container flex flex-col gap-2 rounded-3xl border border-border bg-surface p-2 text-[13px] max-[640px]:border-transparent max-[640px]:bg-transparent ${className ?? ""}`}
      style={style}
    >
      <div className="relative">
        {stage}
        <div className="absolute inset-x-0 bottom-3 mx-auto w-fit rounded-full border border-foreground/10 bg-white/70 p-[5px] shadow-[inset_0_1px_0_oklch(1_0_0/0.55),0_1px_2px_oklch(0_0_0/0.06),0_12px_30px_-10px_oklch(0_0_0/0.22),0_30px_60px_-24px_oklch(0_0_0/0.24)] backdrop-blur-[24px] backdrop-saturate-[1.7] dark:bg-[oklch(0.22_0_0/0.72)] @max-[640px]:static @max-[640px]:mt-2 @max-[640px]:w-auto @max-[640px]:rounded-2xl @max-[640px]:border-transparent @max-[640px]:bg-surface-muted @max-[640px]:p-1 @max-[640px]:shadow-none @max-[640px]:backdrop-blur-none">
          <Inspector
            palette={palette} base={base} baseSelected={!selPoint}
            currentColor={currentColor} accent={accent}
            targetLabel={selPoint ? `Color for Point ${points.indexOf(selPoint) + 1}` : "Color for the base"}
            removeLabel={selPoint ? `Remove Point ${points.indexOf(selPoint) + 1}, ${selPoint.name}` : "Remove point"}
            canRemove={!!selPoint && points.length > 2}
            onSelectBase={() => setSelected("base")}
            onPick={(s) => pickColor(s.color, s.name)}
            onCustom={(c) => pickColor(c, nameFor(c, palette))}
            onRemove={() => selPoint && removePoint(selPoint.id)}
          />
        </div>
      </div>
      <MeshFooter
        grain={grain} animate={animate && !reduced} animateDisabled={reduced}
        canAdd={points.length < clamp(maxPoints, 2, 8)}
        copyState={copyState} saveState={saveState} saveDisabled={!glOk}
        onGrain={(v, commitIt) => { setGrain(v); if (commitIt) commit(points, base, v); }}
        onAnimate={(v) => { setAnimate(v); commit(points, base, grain, v); }}
        onRandomize={randomize} onAdd={() => addPoint()}
        onCopy={doCopy} onSave={doSave}
      />
      <p id={helpId} className="sr-only">
        Arrow keys move the point, Shift moves further. Plus and minus change its size. Delete removes it. Escape selects the base. Scroll on a point to resize it.
      </p>
      <span aria-live="polite" className="sr-only">{announce}</span>
    </div>
  );
}
