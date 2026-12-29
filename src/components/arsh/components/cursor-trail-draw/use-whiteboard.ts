import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { outlinePath, recognize, resample, type Pt } from "./geometry";
import { introShapes } from "./intro";
import { createTick, drawCursor, type LoopContext } from "./loop";
import type {
  BoardItem, CursorTrailDrawProps, LaserPoint, LiveStroke, SpringAnim,
  WhiteboardItem, WhiteboardShape, WhiteboardTool,
} from "./types";
import { DEFAULT_COLORS } from "./types";

let seq = 0;
const nextId = () => `item-${++seq}`;
const publicItems = (items: BoardItem[]): WhiteboardItem[] =>
  items.map(({ id, shape, colorId, width, points }) => ({ id, shape, colorId, width, points }));

export function useWhiteboard(props: CursorTrailDrawProps) {
  const colors = props.colors?.length ? props.colors : DEFAULT_COLORS;
  const size = props.size ?? 4;
  const smoothing = Math.min(1, Math.max(0, props.smoothing ?? 0.5));
  const laserFade = props.laserFade ?? 700;
  const speed = Math.max(0.1, props.speed ?? 1);
  const reduced = useReducedMotion();
  const still = !!props.paused || !!reduced;

  const [items, setItems] = useState<BoardItem[]>([]);
  const [tool, setToolState] = useState<WhiteboardTool>(props.defaultTool ?? "pen");
  const [colorId, setColorId] = useState(colors[0]!.id);
  const [snap, setSnap] = useState(props.defaultSnap ?? true);
  const [toast, setToast] = useState<{ shape: WhiteboardShape; id: string } | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [stage, setStage] = useState({ w: 880, h: 550 });

  const itemsRef = useRef<BoardItem[]>([]);
  const toolRef = useRef(tool); toolRef.current = tool;
  const snapRef = useRef(snap); snapRef.current = snap;
  const stageRef = useRef(stage); stageRef.current = stage;
  const onChangeRef = useRef(props.onChange); onChangeRef.current = props.onChange;
  const liveRef = useRef<LiveStroke | null>(null);
  const laserRef = useRef<LaserPoint[]>([]);
  const springRef = useRef<SpringAnim | null>(null);
  const cursorRef = useRef<Pt>({ x: 500, y: 300 });
  const cursorVisible = useRef(false);
  const keysRef = useRef<Set<string>>(new Set());
  const introRef = useRef<{ t0: number; phase: number; cancelled: boolean } | null>(null);
  const introDone = useRef(false);
  const rafRef = useRef(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const livePathRef = useRef<SVGPathElement | null>(null);
  const laserPathRef = useRef<SVGPathElement | null>(null);
  const animPathRef = useRef<SVGPathElement | null>(null);
  const ringRef = useRef<SVGCircleElement | null>(null);
  const dotRef = useRef<SVGCircleElement | null>(null);

  const vbH = 1000 * (stage.h / Math.max(1, stage.w));
  const baseWidth = (size * 0.85) / Math.max(0.05, stage.w / 1000);
  const colorOf = useCallback(
    (id: string) => colors.find((c) => c.id === id)?.value ?? colors[0]!.value,
    [colors],
  );
  const announce = useCallback((msg: string) => {
    setAnnouncement((prev) => (prev === msg ? msg + " " : msg));
  }, []);
  const commit = useCallback((next: BoardItem[]) => {
    itemsRef.current = next;
    setItems(next);
    onChangeRef.current?.(publicItems(next));
  }, []);
  const showToast = useCallback((shape: WhiteboardShape, id: string) => {
    setToast({ shape, id });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4000);
  }, []);

  const loopCtxRef = useRef<LoopContext | null>(null);
  const startLoop = useCallback(() => {
    if (rafRef.current || !loopCtxRef.current) return;
    const tick = createTick(loopCtxRef.current, () => {
      rafRef.current = requestAnimationFrame((now) => {
        rafRef.current = 0;
        tick(now);
      });
    });
    rafRef.current = requestAnimationFrame((now) => {
      rafRef.current = 0;
      tick(now);
    });
  }, []);

  const startSpring = useCallback(
    (pts: Pt[], target: Pt[], width: number, color: string) => {
      if (still) return;
      springRef.current = {
        pts: pts.map((p) => ({ ...p })),
        vels: pts.map(() => ({ x: 0, y: 0 })),
        target, width, color, done: () => {},
      };
      startLoop();
    },
    [startLoop, still],
  );

  const landStroke = useCallback(
    (rawPts: Pt[], widths: number[], cId: string) => {
      if (rawPts.length < 2) return;
      const rec = snapRef.current ? recognize(rawPts) : null;
      if (rec) {
        const item: BoardItem = {
          id: nextId(), shape: rec.shape, colorId: cId, width: baseWidth,
          points: rec.clean, d: rec.path, filled: false,
          raw: resample(rawPts, 7), rawD: outlinePath(rawPts, widths),
        };
        commit([...itemsRef.current, item]);
        announce(`Snapped to ${rec.shape}`);
        showToast(rec.shape, item.id);
        const from = resample(rawPts, 7);
        const n = Math.min(from.length, rec.clean.length);
        startSpring(from.slice(0, n), rec.clean.slice(0, n), baseWidth, colorOf(cId));
      } else {
        commit([
          ...itemsRef.current,
          {
            id: nextId(), shape: "freehand", colorId: cId, width: baseWidth,
            points: rawPts, d: outlinePath(rawPts, widths), filled: true,
          },
        ]);
        announce("Stroke added");
      }
    },
    [announce, baseWidth, colorOf, commit, showToast, startSpring],
  );

  const keepAsDrawn = useCallback(() => {
    if (!toast) return;
    const item = itemsRef.current.find((i) => i.id === toast.id);
    setToast(null);
    if (!item?.raw || !item.rawD) return;
    const kept: BoardItem = {
      ...item, shape: "freehand", points: item.raw, d: item.rawD,
      filled: true, raw: undefined, rawD: undefined,
    };
    commit(itemsRef.current.map((i) => (i.id === item.id ? kept : i)));
    announce("Kept as drawn");
    const from = resample(item.points, 7);
    const n = Math.min(from.length, item.raw.length);
    startSpring(from.slice(0, n), item.raw.slice(0, n), item.width, colorOf(item.colorId));
  }, [announce, colorOf, commit, startSpring, toast]);

  const undo = useCallback(() => {
    if (!itemsRef.current.length) return;
    setToast(null);
    commit(itemsRef.current.slice(0, -1));
    announce("Undid last stroke");
  }, [announce, commit]);

  const clear = useCallback(() => {
    if (!itemsRef.current.length) return;
    setToast(null);
    commit([]);
    announce("Board cleared");
  }, [announce, commit]);

  const setTool = useCallback(
    (t: WhiteboardTool) => {
      setToolState(t);
      announce(t === "pen" ? "Pen selected" : "Laser pointer selected");
    },
    [announce],
  );

  const toggleSnap = useCallback(() => {
    setSnap((s) => {
      announce(s ? "Shape snapping off" : "Shape snapping on");
      return !s;
    });
  }, [announce]);

  const cancelIntro = useCallback(() => {
    if (!introRef.current) return;
    introRef.current = null;
    introDone.current = true;
    if (liveRef.current && !liveRef.current.kb) liveRef.current = null;
    livePathRef.current?.setAttribute("d", "");
  }, []);

  const runIntro = useCallback(() => {
    if (introDone.current || props.intro === false) return;
    introDone.current = true;
    if (still) {
      for (const s of introShapes(vbH, colors)) {
        landStroke(s.pts, s.pts.map(() => baseWidth), s.colorId);
      }
      setToast(null);
      return;
    }
    introRef.current = { t0: performance.now(), phase: 0, cancelled: false };
    startLoop();
  }, [baseWidth, colors, landStroke, props.intro, startLoop, still, vbH]);

  loopCtxRef.current = {
    liveRef, laserRef, springRef, cursorRef, cursorVisible, keysRef, introRef,
    toolRef, stageRef, livePathRef, laserPathRef, animPathRef, ringRef, dotRef,
    smoothing, laserFade, speed, still, baseWidth, vbH, colors, colorOf,
    landStroke, clearToast: () => setToast(null),
  };

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  return {
    colors, items, tool, colorId, snap, toast, announcement, stage, setStage,
    vbH, livePathRef, laserPathRef, animPathRef, ringRef, dotRef,
    liveRef, laserRef, cursorRef, cursorVisible, keysRef, baseWidth, colorOf,
    setTool, setColorId, toggleSnap, undo, clear, keepAsDrawn, landStroke,
    announce, runIntro, cancelIntro, startLoop, still,
    drawCursor: () => { if (loopCtxRef.current) drawCursor(loopCtxRef.current); },
  };
}
