import { clamp01, mirroredPolar } from "./geometry";
import { EPSILON, FINISH_DRAW } from "./timeline";
import { renderChipsAndPins, renderContext } from "./agent-loop-render-chips";
import {
  headState,
  trailArcPath,
  type FrameInput,
} from "./agent-loop-render-motion";

export type { FrameInput } from "./agent-loop-render-motion";

export function renderAgentLoopFrame(input: FrameInput): void {
  const { root, time, moving, timeline, geometry, reduced, speed } = input;
  if (!root) return;
  const lastBeat = timeline.beats[timeline.beats.length - 1];
  const endBeat = lastBeat?.kind === "end" ? lastBeat : undefined;
  const finishActive = Boolean(endBeat && time >= endBeat.start - EPSILON);
  const finishProgress =
    endBeat && finishActive ? (reduced ? 1 : clamp01((time - endBeat.start) / FINISH_DRAW)) : 0;
  const head = headState(timeline, geometry, time, reduced, speed);
  const headPoint = mirroredPolar(
    geometry.cx,
    geometry.cy,
    geometry.radius,
    head.angle,
    geometry.mirror,
  );

  const headElement = root.querySelector<SVGGElement>("[data-al-head]");
  if (headElement) {
    headElement.setAttribute(
      "transform",
      `translate(${headPoint.x.toFixed(2)} ${headPoint.y.toFixed(2)})`,
    );
    headElement.setAttribute(
      "opacity",
      finishActive ? Math.max(0, 1 - finishProgress).toFixed(3) : "1",
    );
  }

  const trail = root.querySelector<SVGPathElement>("[data-al-trail]");
  const gradient = root.querySelector<SVGLinearGradientElement>("[data-al-trail-grad]");
  const span =
    !reduced && moving && !finishActive ? Math.min(72, head.angularSpeed * 0.13) : 0;
  if (trail && gradient) {
    if (span > 0.25) {
      const tail = mirroredPolar(
        geometry.cx,
        geometry.cy,
        geometry.radius,
        head.angle - span,
        geometry.mirror,
      );
      trail.setAttribute("d", trailArcPath(geometry, head.angle - span, head.angle));
      trail.setAttribute("opacity", "1");
      gradient.setAttribute("x1", tail.x.toFixed(2));
      gradient.setAttribute("y1", tail.y.toFixed(2));
      gradient.setAttribute("x2", headPoint.x.toFixed(2));
      gradient.setAttribute("y2", headPoint.y.toFixed(2));
    } else {
      trail.setAttribute("opacity", "0");
    }
  }

  const ringDraw = root.querySelector<SVGPathElement>("[data-al-ring-draw]");
  const chevrons = root.querySelector<SVGGElement>("[data-al-chevrons]");
  if (chevrons) {
    chevrons.setAttribute(
      "opacity",
      finishActive ? Math.max(0, 1 - finishProgress).toFixed(3) : "1",
    );
  }
  if (ringDraw) {
    const circumference = 2 * Math.PI * geometry.radius;
    if (finishActive && endBeat) {
      ringDraw.setAttribute("stroke-dashoffset", (circumference * (1 - finishProgress)).toFixed(2));
      ringDraw.setAttribute("opacity", "1");
      ringDraw.setAttribute(
        "stroke",
        timeline.finalPass ? "var(--al-accent)" : "var(--border-strong)",
      );
    } else {
      ringDraw.setAttribute("opacity", "0");
      ringDraw.setAttribute("stroke-dashoffset", circumference.toFixed(2));
    }
  }

  renderChipsAndPins(root, input);
  renderContext(root, input);
}
