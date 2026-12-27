import { clamp01, NODE_RADIUS, type AgentLoopGeometry } from "./geometry";
import { formatTokens } from "./labels";
import {
  CALL_LAND,
  CALL_PIN,
  CALL_RESULT,
  CALL_WORK,
  EPSILON,
  GATHER_DROP,
  VERIFY_LAND,
  VERIFY_PIN,
  VERIFY_RESULT,
  VERIFY_WORK,
  type AgentLoopTimeline,
  type BeatKind,
  type TimelineBeat,
} from "./timeline";
import { easeOutCubic, springAt, type FrameInput } from "./agent-loop-render-motion";

interface ChipFrame {
  beat: TimelineBeat;
  pinProgress: number;
  replacementFade: number;
}

const OUT_FADE = 0.08;

function nextSameKindBeat(
  timeline: AgentLoopTimeline,
  beatIndex: number,
  kind: BeatKind,
): TimelineBeat | undefined {
  for (let index = beatIndex + 1; index < timeline.beats.length; index += 1) {
    const beat = timeline.beats[index];
    if (beat?.kind === kind) return beat;
  }
  return undefined;
}

function setOpacity(element: Element | null, value: number): void {
  if (element instanceof HTMLElement || element instanceof SVGElement) {
    element.style.opacity = clamp01(value).toFixed(3);
  }
}

function renderChip(
  element: HTMLElement,
  timeline: AgentLoopTimeline,
  time: number,
  reduced: boolean,
): ChipFrame | null {
  const beat = timeline.beats[Number(element.dataset.alBeat)];
  if (!beat || (beat.kind !== "call" && beat.kind !== "verify")) return null;
  const isCall = beat.kind === "call";
  const pinDuration = isCall ? CALL_PIN : VERIFY_PIN;
  const landDuration = isCall ? CALL_LAND : VERIFY_LAND;
  const workDuration = isCall ? CALL_WORK : VERIFY_WORK;
  const resultDuration = isCall ? CALL_RESULT : VERIFY_RESULT;
  const dt = time - beat.arrive;
  const next = nextSameKindBeat(timeline, beat.index, beat.kind);
  const fadeStart = next ? next.arrive - OUT_FADE : Number.POSITIVE_INFINITY;
  const replacementFade = time >= fadeStart ? 1 - clamp01((time - fadeStart) / OUT_FADE) : 1;

  let pinProgress: number;
  let chipOpacity: number;
  let transform = "";
  let resultProgress: number;
  if (reduced) {
    pinProgress = dt >= 0 ? 1 : 0;
    chipOpacity = dt >= 0 ? 1 : 0;
    resultProgress = dt >= pinDuration + landDuration + workDuration - EPSILON ? 1 : 0;
  } else {
    pinProgress = easeOutCubic(dt / pinDuration);
    chipOpacity = clamp01((dt - pinDuration) / 0.12);
    const spring = springAt(dt - pinDuration, landDuration);
    transform = `translateY(${((1 - spring) * -6).toFixed(2)}px) scale(${(0.94 + 0.06 * spring).toFixed(4)})`;
    resultProgress = easeOutCubic(
      (dt - (pinDuration + landDuration + workDuration)) / resultDuration,
    );
  }

  element.style.opacity = (chipOpacity * replacementFade).toFixed(3);
  element.style.transform = transform;
  setOpacity(element.querySelector("[data-al-chip-spinner]"), 1 - resultProgress);
  setOpacity(element.querySelector("[data-al-chip-ok]"), resultProgress);
  setOpacity(element.querySelector("[data-al-chip-err]"), resultProgress);
  setOpacity(element.querySelector("[data-al-chip-pending-text]"), 1 - resultProgress);
  for (const selector of ["[data-al-chip-result-text]", "[data-al-chip-note]"]) {
    const target = element.querySelector<HTMLElement>(selector);
    if (!target) continue;
    target.style.opacity = resultProgress.toFixed(3);
    target.style.transform = reduced
      ? ""
      : `translateY(${((1 - resultProgress) * 4).toFixed(2)}px)`;
  }
  return { beat, pinProgress, replacementFade };
}

function renderPin(
  root: HTMLElement,
  lane: "act" | "verify",
  geometry: AgentLoopGeometry,
  frame: ChipFrame | null,
  overrideOpacity?: number,
): void {
  const group = root.querySelector<SVGGElement>(`[data-al-pin="${lane}"]`);
  if (!group) return;
  const node = geometry.nodes[lane];
  const x = node.x;
  const y1 = node.y + NODE_RADIUS;
  const y2 = frame ? y1 + (geometry.laneTop - y1) * frame.pinProgress : y1;
  const opacity = overrideOpacity ?? frame?.replacementFade ?? 0;
  group.setAttribute("opacity", clamp01(opacity).toFixed(3));
  const line = group.querySelector<SVGLineElement>("[data-al-pin-line]");
  if (line) {
    line.setAttribute("x1", x.toFixed(2));
    line.setAttribute("x2", x.toFixed(2));
    line.setAttribute("y1", y1.toFixed(2));
    line.setAttribute("y2", y2.toFixed(2));
  }
  const dot = group.querySelector<SVGCircleElement>("[data-al-pin-dot]");
  if (dot) {
    dot.setAttribute("cx", x.toFixed(2));
    dot.setAttribute("cy", y2.toFixed(2));
    dot.setAttribute("opacity", frame && frame.pinProgress > 0 ? "1" : "0");
  }
}

function renderChipsAndPins(root: HTMLElement, input: FrameInput): void {
  const { timeline, geometry, time, reduced } = input;
  if (!geometry.singleLane) {
    const act = root.querySelector<HTMLElement>('[data-al-chip="act"]');
    const verify = root.querySelector<HTMLElement>('[data-al-chip="verify"]');
    renderPin(root, "act", geometry, act ? renderChip(act, timeline, time, reduced) : null);
    renderPin(root, "verify", geometry, verify ? renderChip(verify, timeline, time, reduced) : null);
    return;
  }

  const active = root.querySelector<HTMLElement>('[data-al-chip="single"]');
  const activeFrame = active ? renderChip(active, timeline, time, reduced) : null;
  const activeKind = active?.dataset.alKind === "verify" ? "verify" : "act";
  const otherKind = activeKind === "act" ? "verify" : "act";
  const outgoing = root.querySelector<HTMLElement>("[data-al-chip-outgoing]");
  const outProgress = activeFrame ? clamp01((time - activeFrame.beat.arrive) / OUT_FADE) : 1;
  const outgoingKind = outgoing?.dataset.alKind === "verify" ? "verify" : "act";

  if (activeFrame) renderPin(root, activeKind, geometry, activeFrame);
  else renderPin(root, activeKind, geometry, null);
  if (activeFrame && outgoing && outgoingKind !== activeKind) {
    renderPin(root, otherKind, geometry, {
      beat: activeFrame.beat,
      pinProgress: 1,
      replacementFade: 1 - outProgress,
    });
  } else {
    renderPin(root, otherKind, geometry, null);
  }

  if (outgoing) {
    outgoing.style.opacity = (1 - outProgress).toFixed(3);
    outgoing.style.transform = `translateY(${(-2 * outProgress).toFixed(2)}px) scale(${(1 - 0.02 * outProgress).toFixed(4)})`;
    outgoing.style.visibility = outProgress >= 1 ? "hidden" : "visible";
  }
}

function renderContext(root: HTMLElement, input: FrameInput): void {
  const { timeline, iterations, time, reduced } = input;
  let total = 0;
  for (const beat of timeline.beats) {
    if (beat.kind !== "gather") continue;
    const gather = iterations[beat.iteration]?.gather;
    if (!gather) continue;
    if (time + EPSILON < beat.arrive) break;
    const progress = reduced ? 1 : easeOutCubic((time - beat.arrive) / GATHER_DROP);
    total += gather.tokens * progress;
  }
  const totalElement = root.querySelector<HTMLElement>("[data-al-total-tokens]");
  if (totalElement) totalElement.textContent = formatTokens(total);

  for (const slot of root.querySelectorAll<HTMLElement>("[data-al-slot]")) {
    const content = slot.querySelector<HTMLElement>("[data-al-slot-content]");
    if (!content) continue;
    const iteration = Number(slot.dataset.alSlot);
    const gatherBeat = timeline.beats.find(
      (beat) => beat.kind === "gather" && beat.iteration === iteration,
    );
    if (!gatherBeat) continue;
    const progress = reduced
      ? time >= gatherBeat.arrive - EPSILON
        ? 1
        : 0
      : easeOutCubic((time - gatherBeat.arrive) / GATHER_DROP);
    content.style.opacity = progress.toFixed(3);
    content.style.transform = reduced
      ? ""
      : `translateY(${((1 - progress) * -6).toFixed(2)}px)`;
  }
}

export { renderChipsAndPins, renderContext };
