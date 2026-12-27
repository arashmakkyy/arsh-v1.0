import type { AgentLoopStation } from "./agent-loop-types";

export interface Point {
  x: number;
  y: number;
}

export interface LaneBox {
  x: number;
  y: number;
  width: number;
  height: number;
  centerX: number;
}

export interface AgentLoopGeometry {
  containerWidth: number;
  innerWidth: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
  radius: number;
  mirror: boolean;
  singleLane: boolean;
  compact: boolean;
  tight: boolean;
  actAngle: number;
  verifyAngle: number;
  nodes: Record<AgentLoopStation, Point>;
  laneTop: number;
  lanes: {
    act: LaneBox;
    verify: LaneBox;
    single: LaneBox;
  };
}

export const INNER_PAD = 16;
export const WIDE_BREAKPOINT = 640;
export const CONTEXT_COLUMN = 192;
export const WIDE_GAP = 24;
export const NODE_RADIUS = 7;
export const LANE_HEIGHT = 56;
export const TOP_PAD = 40;
export const LANE_GAP = 12;
export const BOTTOM_PAD = 4;
export const READY_ANGLE = 300;
export const ACT_ANGLE = 130;
export const VERIFY_ANGLE = 230;
export const ACT_ANGLE_TIGHT = 142;
export const VERIFY_ANGLE_TIGHT = 218;

export const SSR_CONTAINER_WIDTH = 760;
export const SSR_RING_WIDTH = 512;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function polar(cx: number, cy: number, radius: number, degrees: number): Point {
  const radians = (degrees * Math.PI) / 180;
  return {
    x: cx + radius * Math.sin(radians),
    y: cy - radius * Math.cos(radians),
  };
}

export function mirroredPolar(
  cx: number,
  cy: number,
  radius: number,
  degrees: number,
  mirror: boolean,
): Point {
  const point = polar(cx, cy, radius, degrees);
  return mirror ? { x: 2 * cx - point.x, y: point.y } : point;
}

export function stationAngle(
  geometry: AgentLoopGeometry,
  station: AgentLoopStation,
  iteration: number,
): number {
  const base = 360 * (iteration + 1);
  if (station === "gather") return base;
  if (station === "act") return base + geometry.actAngle;
  return base + geometry.verifyAngle;
}

export function ringWidthForContainer(containerWidth: number): number {
  const inner = Math.max(0, containerWidth - INNER_PAD * 2);
  if (containerWidth < WIDE_BREAKPOINT) return inner;
  return Math.max(0, inner - WIDE_GAP - CONTEXT_COLUMN);
}

export function computeGeometry(
  containerWidth: number,
  measuredRingWidth: number,
  mirror = false,
): AgentLoopGeometry {
  const innerWidth = Math.max(0, containerWidth - INNER_PAD * 2);
  const width = measuredRingWidth > 0 ? measuredRingWidth : 320;
  const singleLane = containerWidth < WIDE_BREAKPOINT;
  const compact = width < 360;
  const tight = width < 320;
  const radius = clamp(width * 0.29, 72, 148);
  const cx = width / 2;
  const cy = TOP_PAD + radius;
  const height = TOP_PAD + radius * 2 + LANE_GAP + LANE_HEIGHT + BOTTOM_PAD;
  const actAngle = tight ? ACT_ANGLE_TIGHT : ACT_ANGLE;
  const verifyAngle = tight ? VERIFY_ANGLE_TIGHT : VERIFY_ANGLE;
  const gather = mirroredPolar(cx, cy, radius, 0, mirror);
  const act = mirroredPolar(cx, cy, radius, actAngle, mirror);
  const verify = mirroredPolar(cx, cy, radius, verifyAngle, mirror);
  const laneTop = cy + radius + LANE_GAP;
  const wideLaneWidth = clamp(width * 0.4, 124, 184);
  const singleLaneWidth = clamp(width - 24, 140, 260);
  const singleX = cx - singleLaneWidth / 2;
  const actX = clamp(act.x - wideLaneWidth / 2, 0, Math.max(0, width - wideLaneWidth));
  const verifyX = clamp(verify.x - wideLaneWidth / 2, 0, Math.max(0, width - wideLaneWidth));

  return {
    containerWidth,
    innerWidth,
    width,
    height,
    cx,
    cy,
    radius,
    mirror,
    singleLane,
    compact,
    tight,
    actAngle,
    verifyAngle,
    nodes: { gather, act, verify },
    laneTop,
    lanes: {
      act: { x: actX, y: laneTop, width: wideLaneWidth, height: LANE_HEIGHT, centerX: actX + wideLaneWidth / 2 },
      verify: {
        x: verifyX,
        y: laneTop,
        width: wideLaneWidth,
        height: LANE_HEIGHT,
        centerX: verifyX + wideLaneWidth / 2,
      },
      single: {
        x: singleX,
        y: laneTop,
        width: singleLaneWidth,
        height: LANE_HEIGHT,
        centerX: cx,
      },
    },
  };
}

export function clamp01(value: number): number {
  return clamp(value, 0, 1);
}

export function ringDrawPath(cx: number, cy: number, radius: number, mirror: boolean): string {
  const topY = cy - radius;
  const bottomY = cy + radius;
  const sweep = mirror ? 0 : 1;
  return `M ${cx.toFixed(2)} ${topY.toFixed(2)} A ${radius.toFixed(2)} ${radius.toFixed(2)} 0 0 ${sweep} ${cx.toFixed(2)} ${bottomY.toFixed(2)} A ${radius.toFixed(2)} ${radius.toFixed(2)} 0 0 ${sweep} ${cx.toFixed(2)} ${topY.toFixed(2)}`;
}
