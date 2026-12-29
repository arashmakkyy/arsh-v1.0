export interface RaceItem {
  id: string;
  label: string;
  group?: string;
}

export interface RaceFrame {
  period: string;
  values: Record<string, number>;
}

export interface RaceGroup {
  id: string;
  label: string;
}

export interface RaceBarChartLabels {
  total: string;
  play: string;
  pause: string;
  replay: string;
  period: string;
  keys: string;
  leads: string;
  reading: string;
  rankOf: string;
  ofTotal: string;
  vsPeriod: string;
  item: string;
}

export const DEFAULT_LABELS: RaceBarChartLabels = {
  total: "Total {value}",
  play: "Play",
  pause: "Pause",
  replay: "Replay",
  period: "{label}, period",
  keys: "Space plays or pauses. Arrow keys step periods and read bars by rank. Home and End jump to the first or last period.",
  leads: "{period}. {name} leads with {value}.",
  reading: "{name}, rank {rank}, {value}",
  rankOf: "Rank {rank} of {count}",
  ofTotal: "{percent} of total",
  vsPeriod: "{delta} vs {period}",
  item: "Item",
};

export interface RaceBarChartProps {
  items: RaceItem[];
  frames: RaceFrame[];
  label: string;
  groups?: RaceGroup[];
  formatValue?: (value: number) => string;
  formatTick?: (value: number) => string;
  bars?: number;
  frame?: number;
  defaultFrame?: number;
  onFrameChange?: (index: number) => void;
  playing?: boolean;
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  autoPlay?: boolean;
  frameDuration?: number;
  loop?: boolean;
  highlight?: string;
  labels?: Partial<RaceBarChartLabels>;
  className?: string;
}
