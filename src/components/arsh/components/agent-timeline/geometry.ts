export const ROW_HEIGHT = 44;
export const BAR_HEIGHT = 16;
export const AXIS_HEIGHT = 30;
export const ROW_PAD = 6;
export const LABEL_WIDTH = 176;
export const MIN_PLOT_WIDTH = 320;
export const PLOT_START = 12;
export const GUTTER = 20;
export const PORT_TOP = 30;

export function niceStep(duration: number, target = 6): number {
  const steps = [0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600];
  const raw = Math.max(duration, 0.1) / target;
  return steps.find((step) => step >= raw) ?? Math.ceil(raw / 3600) * 3600;
}

export function buildTicks(duration: number): number[] {
  const step = niceStep(duration);
  const ticks: number[] = [];
  const count = Math.floor(duration / step + 1e-6);
  for (let i = 0; i <= count; i += 1) ticks.push(i * step);
  return ticks;
}

/** Link box for an elbow connector, in plot pixels. */
export function linkBox(input: {
  kind: "dispatch" | "result";
  fromTime: number;
  toTime: number;
  fromRow: number;
  toRow: number;
}): { top: number; height: number; start: string; width: string } {
  const { kind, fromTime, toTime, fromRow, toRow } = input;
  const center = (row: number) => ROW_PAD + ROW_HEIGHT * row + ROW_HEIGHT / 2 + 0.75;
  const startRow = kind === "dispatch" ? fromRow : toRow;
  const top = ROW_PAD + ROW_HEIGHT * startRow + PORT_TOP;
  const bottom = kind === "dispatch" ? center(toRow) : center(fromRow);
  const offset = kind === "dispatch" ? "- 0.75px" : "- 0px";
  const seconds = (value: number) => String(Number(value.toFixed(6)));
  return {
    top,
    height: Math.max(0, bottom - top),
    start: `calc(${seconds(fromTime)} / var(--axis) * 100% ${offset})`,
    width: `calc(${seconds(Math.max(0, toTime - fromTime))} / var(--axis) * 100% + 0.75px)`,
  };
}
