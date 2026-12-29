import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { animate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { motionTokens } from "../../lib/motion-tokens";
import { bodyClip, bodyRimClip, flapClip, stubRestClip } from "./tear";

type Phase = "idle" | "dragging" | "ripping" | "falling" | "gone";

export interface UseTicketTearOptions {
  torn?: boolean;
  defaultTorn: boolean;
  onTornChange?: (torn: boolean) => void;
  stubWidth: number;
}

export function useTicketTear({ torn, defaultTorn, onTornChange, stubWidth }: UseTicketTearOptions) {
const reduced = useReducedMotion();
const rootRef = useRef<HTMLDivElement>(null);
const [size, setSize] = useState({ bodyW: 309, h: 192 });
const [rtl, setRtl] = useState(false);
const [phase, setPhase] = useState<Phase>(defaultTorn ? "gone" : "idle");
const [announced, setAnnounced] = useState(false);
const phaseRef = useRef(phase);
phaseRef.current = phase;
const dragRef = useRef<{ id: number; x: number; y: number; t: number; vx: number; vy: number } | null>(null);
const lastHoleRef = useRef(0);
const notifiedRef = useRef(defaultTorn);

const stubW = Math.max(48, stubWidth - 3);
const sign = rtl ? -1 : 1;

// Tear progress (0..1 of the height) drives every clip polygon.
const progress = useMotionValue(defaultTorn ? 1 : 0);
const flapXTarget = useMotionValue(0);
const flapYTarget = useMotionValue(0);
const flapRotTarget = useMotionValue(0);
const flapOpacity = useMotionValue(1);
const spring = { stiffness: 260, damping: 24, mass: 1 };
const flapX = useSpring(flapXTarget, spring);
const flapY = useSpring(flapYTarget, spring);
const flapRot = useSpring(flapRotTarget, spring);

const { bodyW, h } = size;
const bodyClipPath = useTransform(progress, (p) => bodyClip(bodyW, h, p * h, rtl));
const bodyRimClipPath = useTransform(progress, (p) => bodyRimClip(bodyW, h, p * h, rtl));
const restClipPath = useTransform(progress, (p) => stubRestClip(stubW, h, p * h));
const flapClipPath = useTransform(progress, (p) =>
  phaseRef.current === "falling" || phaseRef.current === "gone"
    ? `polygon(0px 0px, ${stubW}px 0px, ${stubW}px ${h}px, 0px ${h}px)`
    : flapClip(stubW, p * h, rtl),
);
const flapRimClipPath = useTransform(progress, (p) => flapClip(stubW, p * h, rtl, -0.85));
const flapOrigin = useTransform(progress, (p) => `${rtl ? stubW - 5 : 5}px ${p * h}px`);
const rimOpacity = useTransform(progress, (p) => (p > 0.001 ? 1 : 0));

useEffect(() => {
  const root = rootRef.current;
  if (!root) return;
  const measure = () => {
    setRtl(getComputedStyle(root).direction === "rtl");
    setSize({ bodyW: Math.max(80, root.clientWidth - stubW + 10), h: root.clientHeight || 192 });
  };
  measure();
  const ro = new ResizeObserver(measure);
  ro.observe(root);
  return () => ro.disconnect();
}, [stubW]);

const finish = useCallback(() => {
  setPhase("gone");
  setAnnounced(true);
  if (!notifiedRef.current) {
    notifiedRef.current = true;
    onTornChange?.(true);
  }
}, [onTornChange]);

const fall = useCallback(
  (vx: number, vy: number) => {
    if (reduced) {
      animate(flapOpacity, 0, { duration: motionTokens.duration.considered, onComplete: finish });
      return;
    }
    setPhase("falling");
    progress.set(1);
    const drift = Math.max(-160, Math.min(160, vx * 90));
    animate(flapXTarget, flapXTarget.get() + sign * 14 + drift, { duration: 0.55, ease: "easeOut" });
    animate(flapRotTarget, flapRotTarget.get() + sign * (16 + Math.abs(vx) * 10), {
      type: "spring",
      stiffness: 90,
      damping: 14,
    });
    animate(flapYTarget, flapYTarget.get() - 4, { duration: 0.09, ease: "easeOut" }).then(() =>
      animate(flapYTarget, flapYTarget.get() + h + 160, {
        duration: 0.5,
        ease: [0.5, 0, 0.9, 0.6],
      }),
    );
    animate(flapOpacity, 0, { duration: 0.55, ease: "easeIn", onComplete: finish });
    void vy;
  },
  [finish, flapOpacity, flapRotTarget, flapXTarget, flapYTarget, h, progress, reduced, sign],
);

const rip = useCallback(
  (fast = false, vx = 0, vy = 0) => {
    if (phaseRef.current === "ripping" || phaseRef.current === "falling" || phaseRef.current === "gone") return;
    if (reduced) {
      progress.set(1);
      fall(0, 0);
      return;
    }
    setPhase("ripping");
    flapRotTarget.set(sign * 13);
    flapYTarget.set(12);
    const remaining = 1 - progress.get();
    animate(progress, 1, {
      duration: fast ? 0.16 : Math.max(0.18, remaining * 0.55),
      ease: [0.55, 0, 0.9, 0.5],
      onComplete: () => fall(vx, vy),
    });
  },
  [fall, flapRotTarget, flapYTarget, progress, reduced, sign],
);

const reset = useCallback(() => {
  progress.set(0);
  flapXTarget.set(0);
  flapYTarget.set(0);
  flapRotTarget.set(0);
  flapOpacity.set(1);
  notifiedRef.current = false;
  lastHoleRef.current = 0;
  setAnnounced(false);
  setPhase("idle");
}, [flapOpacity, flapRotTarget, flapXTarget, flapYTarget, progress]);

// Controlled torn: true tears it off, false puts a fresh stub on.
const tornRef = useRef(torn);
useEffect(() => {
  if (torn === tornRef.current) return;
  tornRef.current = torn;
  if (torn) rip();
  else if (phaseRef.current === "gone" || phaseRef.current === "falling") reset();
}, [torn, rip, reset]);

const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
  if (phaseRef.current !== "idle") return;
  e.currentTarget.setPointerCapture(e.pointerId);
  dragRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, vx: 0, vy: 0 };
  setPhase("dragging");
};

const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
  const drag = dragRef.current;
  if (!drag || drag.id !== e.pointerId || phaseRef.current !== "dragging") return;
  const dt = Math.max(1, e.timeStamp - drag.t);
  drag.vx = (e.clientX - drag.x) / dt;
  drag.vy = (e.clientY - drag.y) / dt;
  const away = sign * (e.clientX - drag.x);
  const down = e.clientY - drag.y;
  if (!reduced) {
    const tearY = Math.max(progress.get() * h, down * 1.28 + Math.max(0, away) * 0.4);
    const next = Math.min(1, tearY / h);
    progress.set(next);
    const hole = Math.floor((next * h) / 10);
    if (hole > lastHoleRef.current) {
      lastHoleRef.current = hole;
      navigator.vibrate?.(1);
    }
    flapXTarget.set(sign * Math.max(-6, Math.min(34, away * 0.15)));
    flapYTarget.set(Math.max(-4, Math.min(30, down * 0.05)));
    flapRotTarget.set(sign * Math.max(-4, Math.min(16, away * 0.14 + down * 0.1)));
    if (next >= 0.98) {
      dragRef.current = null;
      rip(true, drag.vx, drag.vy);
    }
  } else if (down > 56 || away > 56) {
    dragRef.current = null;
    rip(true);
  }
};

const endDrag = (e: PointerEvent<HTMLDivElement>) => {
  const drag = dragRef.current;
  if (!drag || drag.id !== e.pointerId) return;
  dragRef.current = null;
  if (phaseRef.current !== "dragging") return;
  const flick = drag.vy > 0.75 || sign * drag.vx > 0.75;
  if (flick && progress.get() > 0.04) {
    rip(true, drag.vx, drag.vy);
    return;
  }
  setPhase("idle");
  // The flap springs most of the way back; the tear itself only grows.
  flapXTarget.set(flapXTarget.get() * 0.25);
  flapYTarget.set(flapYTarget.get() * 0.25);
  flapRotTarget.set(flapRotTarget.get() * 0.25);
};

const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    rip();
  }
};

  return {
    rootRef,
    rtl,
    phase,
    announced,
    stubW,
    bodyClipPath,
    bodyRimClipPath,
    restClipPath,
    flapClipPath,
    flapRimClipPath,
    flapOrigin,
    rimOpacity,
    flapX,
    flapY,
    flapRot,
    flapOpacity,
    reduced,
    onPointerDown,
    onPointerMove,
    endDrag,
    onKeyDown,
  };
}
