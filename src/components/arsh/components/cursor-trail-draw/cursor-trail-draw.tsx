import { useEffect, useId, useRef } from "react";
import { useWhiteboard } from "./use-whiteboard";
import { SnapToast, WhiteboardToolbar } from "./toolbar";
import type { Pt } from "./geometry";
import type { CursorTrailDrawProps } from "./types";

const HELP =
  "Draw with a pointer, or with the keyboard: arrow keys move the cursor, Shift moves slowly, Space or Enter puts the pen down and lifts it, Escape cancels a stroke. P picks the pen, L the laser pointer, S turns shape snapping on or off, and Control or Command Z undoes.";

export function CursorTrailDraw(props: CursorTrailDrawProps) {
  const label = props.label ?? "Whiteboard";
  const hint = props.hint ?? "Draw a rough circle, box or line. It snaps clean.";
  const wb = useWhiteboard(props);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const stageElRef = useRef<HTMLDivElement | null>(null);
  const drawingRef = useRef(false);
  const kbDownRef = useRef(false);

  useEffect(() => {
    const el = stageElRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      if (r.width > 0) wb.setStage({ w: r.width, h: r.height });
    });
    ro.observe(el);
    const io = new IntersectionObserver(
      (entries) => { if (entries.some((e) => e.isIntersecting)) wb.runIntro(); },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toUnits = (e: React.PointerEvent): Pt => {
    const r = stageElRef.current!.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * 1000,
      y: ((e.clientY - r.top) / r.height) * wb.vbH,
    };
  };

  const beginStroke = (p: Pt, kb = false) => {
    wb.liveRef.current = {
      pts: [p], widths: [wb.baseWidth * 0.4], tip: { ...p }, target: { ...p },
      width: wb.baseWidth * 0.4, colorId: wb.colorId, color: wb.colorOf(wb.colorId), kb,
    };
    wb.startLoop();
  };

  const endStroke = () => {
    const live = wb.liveRef.current;
    wb.liveRef.current = null;
    wb.livePathRef.current?.setAttribute("d", "");
    if (!live || live.pts.length < 2) return;
    const widths = live.widths.map((w, i) => {
      const taper = Math.min(1, i / 5, (live.widths.length - i) / 4 + 0.35);
      return w * Math.max(0.25, taper);
    });
    wb.landStroke(live.pts, widths, live.colorId);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    wb.cancelIntro();
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const p = toUnits(e);
    wb.cursorRef.current = p;
    wb.cursorVisible.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    if (wb.tool === "pen") { beginStroke(p); wb.announce("Pen down"); }
    else if (!wb.still) {
      wb.laserRef.current.push({ ...p, t: performance.now() });
      wb.startLoop();
    }
    wb.drawCursor();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = toUnits(e);
    wb.cursorRef.current = p;
    wb.cursorVisible.current = true;
    if (wb.tool === "laser") {
      if (!wb.still) wb.laserRef.current.push({ ...p, t: performance.now() });
      wb.startLoop();
    } else if (drawingRef.current && wb.liveRef.current) {
      wb.liveRef.current.target = p;
      wb.startLoop();
    }
    wb.drawCursor();
  };

  const onPointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (wb.tool === "pen") { endStroke(); wb.announce("Pen up"); }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const key = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && key === "z") { e.preventDefault(); wb.undo(); return; }
    if (key.startsWith("arrow") || key === "shift") {
      e.preventDefault();
      wb.cancelIntro();
      wb.keysRef.current.add(key);
      wb.startLoop();
      return;
    }
    if (key === " " || key === "enter") {
      e.preventDefault();
      wb.cancelIntro();
      if (wb.tool !== "pen") return;
      if (kbDownRef.current) {
        kbDownRef.current = false; endStroke(); wb.announce("Pen up");
      } else {
        kbDownRef.current = true;
        wb.cursorVisible.current = true;
        beginStroke({ ...wb.cursorRef.current }, true);
        wb.announce("Pen down");
      }
      return;
    }
    if (key === "escape") {
      kbDownRef.current = false;
      wb.liveRef.current = null;
      wb.livePathRef.current?.setAttribute("d", "");
      wb.announce("Stroke cancelled");
      return;
    }
    if (key === "p") { wb.cancelIntro(); wb.setTool("pen"); }
    if (key === "l") { wb.cancelIntro(); wb.setTool("laser"); }
    if (key === "s") { wb.cancelIntro(); wb.toggleSnap(); }
  };

  const onKeyUp = (e: React.KeyboardEvent<HTMLDivElement>) =>
    wb.keysRef.current.delete(e.key.toLowerCase());

  const counts = new Map<string, number>();
  for (const item of wb.items) counts.set(item.shape, (counts.get(item.shape) ?? 0) + 1);
  const summary = wb.items.length
    ? "On the board: " +
      [...counts.entries()].map(([s, n]) => `${n} ${s}${n > 1 ? "s" : ""}`).join(", ") + "."
    : "The board is empty.";
  const gridStep = 22000 / Math.max(1, wb.stage.w);

  return (
    <div className="@container w-full"><section
      aria-labelledby={`${uid}-title`}
      style={{ "--ctd-accent": props.accent ?? "var(--accent)", ...props.style } as React.CSSProperties}
      className={`flex w-full flex-col gap-2 rounded-3xl border border-border bg-surface p-2 text-foreground [@container(max-width:560px)]:border-transparent [@container(max-width:560px)]:bg-transparent [@container(max-width:560px)]:p-0 ${props.className ?? ""}`}
    >
      <header className="flex items-center justify-between gap-4 px-4 pb-1 pt-2">
        <h3 id={`${uid}-title`} className="font-[family-name:var(--font-display)] text-sm font-medium leading-tight">
          {label}
        </h3>
        <p aria-hidden="true" className="text-[13px] leading-tight text-[var(--text-secondary)]">
          <bdi dir="ltr">{wb.items.length} {wb.items.length === 1 ? "item" : "items"}</bdi>
        </p>
      </header>

      <div
        ref={stageElRef}
        data-tool={wb.tool}
        className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border bg-[color-mix(in_oklab,var(--surface-muted)_55%,var(--surface))] shadow-[inset_0_1px_0_color-mix(in_oklab,var(--surface)_70%,transparent)] [@container(max-width:560px)]:aspect-[4/5] [@container(max-width:560px)]:rounded-none [@container(max-width:560px)]:border-transparent [@container(max-width:560px)]:bg-transparent [@container(max-width:560px)]:shadow-none"
      >
        <div
          role="application"
          aria-roledescription="whiteboard"
          aria-label={`${label} canvas`}
          aria-describedby={`${uid}-help ${uid}-sum`}
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={() => { wb.cursorVisible.current = false; wb.drawCursor(); }}
          onKeyDown={onKeyDown}
          onKeyUp={onKeyUp}
          onFocus={() => { wb.cursorVisible.current = true; wb.drawCursor(); }}
          onBlur={() => { wb.cursorVisible.current = false; wb.keysRef.current.clear(); wb.drawCursor(); }}
          className="absolute inset-0 cursor-none touch-none outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--ctd-accent)]"
        >
          <svg
            viewBox={`0 0 1000 ${Math.round(wb.vbH * 10) / 10}`}
            preserveAspectRatio="xMinYMin slice"
            aria-hidden="true"
            className="block h-full w-full"
          >
            <defs>
              <pattern id={`${uid}-grid`} patternUnits="userSpaceOnUse" width={gridStep} height={gridStep}>
                <circle cx={gridStep / 2} cy={gridStep / 2} r={1000 / Math.max(1, wb.stage.w)} fill="var(--border)" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${uid}-grid)`} />
            <g>
              {wb.items.map((item) => (
                <path
                  key={item.id}
                  d={item.d}
                  fill={item.filled ? wb.colorOf(item.colorId) : "none"}
                  stroke={item.filled ? "none" : wb.colorOf(item.colorId)}
                  strokeWidth={item.filled ? undefined : item.width}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
            </g>
            <path ref={wb.animPathRef} fill="var(--foreground)" />
            <path ref={wb.livePathRef} fill="var(--foreground)" />
            <path ref={wb.laserPathRef} fill="var(--ctd-accent)" opacity="0.9" />
            <circle ref={wb.ringRef} fill="none" stroke={wb.tool === "laser" ? "var(--ctd-accent)" : "var(--foreground)"} opacity="0" />
            <circle ref={wb.dotRef} fill={wb.tool === "laser" ? "var(--ctd-accent)" : "var(--foreground)"} opacity="0" />
          </svg>
        </div>

        {hint && (
          <p
            aria-hidden="true"
            data-hidden={wb.items.length > 0 || undefined}
            className="pointer-events-none absolute inset-x-5 top-0 flex items-center justify-center pb-16 text-center text-[13px] text-[var(--text-muted)] transition-opacity duration-300 data-[hidden]:opacity-0"
            style={{ height: "calc(100% - 0px)" }}
          >
            {hint}
          </p>
        )}

        <SnapToast toast={wb.toast} onKeep={wb.keepAsDrawn} />
        <WhiteboardToolbar
          colors={wb.colors}
          tool={wb.tool}
          colorId={wb.colorId}
          snap={wb.snap}
          canUndo={wb.items.length > 0}
          onTool={(t) => { wb.cancelIntro(); wb.setTool(t); }}
          onColor={(id) => { wb.cancelIntro(); wb.setColorId(id); }}
          onSnap={() => { wb.cancelIntro(); wb.toggleSnap(); }}
          onUndo={wb.undo}
          onClear={wb.clear}
        />
      </div>

      <p id={`${uid}-help`} className="sr-only">{HELP}</p>
      <p id={`${uid}-sum`} className="sr-only">{summary}</p>
      <span role="status" aria-live="polite" className="sr-only">{wb.announcement}</span>
    </section></div>
  );
}
