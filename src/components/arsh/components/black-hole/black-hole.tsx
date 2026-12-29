import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
} from "react";
import { motionTokens } from "../../lib/motion-tokens";
import { createScene } from "./gl";
import { paintSubtree } from "./paint";
import type { BlackHoleHandle, BlackHoleOptions, BlackHoleProps } from "./types";

export type { BlackHoleHandle, BlackHoleOptions, BlackHoleProps } from "./types";

const FALLBACK_MS = 200;

function setHidden(targets: Element[], hidden: boolean) {
  for (const t of targets) {
    if (t instanceof HTMLElement) t.style.visibility = hidden ? "hidden" : "";
  }
}

async function fade(targets: Element[], to: number) {
  const animations = targets
    .filter((t): t is HTMLElement => t instanceof HTMLElement)
    .map((t) =>
      t.animate([{ opacity: to === 0 ? 1 : 0 }, { opacity: to }], {
        duration: FALLBACK_MS,
        easing: `cubic-bezier(${motionTokens.ease.standard.join(",")})`,
        fill: "forwards",
      }),
    );
  await Promise.all(animations.map((a) => a.finished.catch(() => undefined)));
  for (const a of animations) a.cancel();
}

export const BlackHole = forwardRef<BlackHoleHandle, BlackHoleProps>(function BlackHole(
  { children, className, style },
  ref,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const queueRef = useRef<Promise<void>>(Promise.resolve());

  const run = useCallback(
    async (mode: "swallow" | "release", targets: Element[], options?: BlackHoleOptions) => {
      const root = rootRef.current;
      const content = contentRef.current;
      const canvas = canvasRef.current;
      const live = targets.filter((t) => t.isConnected);
      if (!root || !content || !canvas || live.length === 0) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (mode === "release") setHidden(live, true);

      const rootRect = root.getBoundingClientRect();
      const rects = live.map((t) => {
        const r = t.getBoundingClientRect();
        return { x: r.x - rootRect.x, y: r.y - rootRect.y, w: r.width, h: r.height };
      });
      const origin = options?.origin
        ? { x: options.origin.x - rootRect.x, y: options.origin.y - rootRect.y }
        : {
            x: rects.reduce((s, r) => s + r.x + r.w / 2, 0) / rects.length,
            y: rects.reduce((s, r) => s + r.y + r.h / 2, 0) / rects.length,
          };
      const duration = (options?.duration ?? 1.3) * (mode === "release" ? 0.85 : 1);

      if (reduced) {
        if (mode === "swallow") {
          await fade(live, 0);
          setHidden(live, true);
        } else {
          setHidden(live, false);
          await fade(live, 1);
        }
        return;
      }

      try {
        const scale = Math.min(window.devicePixelRatio || 1, 2);
        const [background, items] = await Promise.all([
          paintSubtree(content, live, "background", rootRect.width, rootRect.height, scale),
          paintSubtree(content, live, "targets", rootRect.width, rootRect.height, scale),
        ]);
        canvas.width = Math.round(rootRect.width * scale);
        canvas.height = Math.round(rootRect.height * scale);
        const scene = createScene(
          canvas,
          background,
          items,
          rects,
          { w: rootRect.width, h: rootRect.height },
          origin,
        );
        const direction = mode === "swallow" ? 1 : -1;
        canvas.style.display = "block";
        scene.draw(mode === "swallow" ? 0 : 1, direction as 1 | -1);
        content.style.visibility = "hidden";
        await new Promise<void>((resolve) => {
          const start = performance.now();
          const frame = (now: number) => {
            const t = Math.min((now - start) / (duration * 1000), 1);
            scene.draw(mode === "swallow" ? t : 1 - t, direction as 1 | -1);
            if (t < 1) requestAnimationFrame(frame);
            else resolve();
          };
          requestAnimationFrame(frame);
        });
        scene.dispose();
      } catch (err) { console.warn("black-hole fallback", err);
        // No WebGL2 or painting failed: same 200ms fade as reduced motion.
        if (mode === "swallow") {
          await fade(live, 0);
        } else {
          setHidden(live, false);
          await fade(live, 1);
        }
      } finally {
        canvas.style.display = "none";
        content.style.visibility = "";
        setHidden(live, mode === "swallow");
      }
    },
    [],
  );

  useImperativeHandle(
    ref,
    () => ({
      swallow: (targets, options) => {
        const next = queueRef.current.then(() => run("swallow", targets, options));
        queueRef.current = next.catch(() => undefined);
        return next;
      },
      release: (targets, options) => {
        const next = queueRef.current.then(() => run("release", targets, options));
        queueRef.current = next.catch(() => undefined);
        return next;
      },
    }),
    [run],
  );

  return (
    <div ref={rootRef} className={`relative ${className ?? ""}`} style={style}>
      <div ref={contentRef}>{children}</div>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden h-full w-full"
      />
    </div>
  );
});

export default BlackHole;
