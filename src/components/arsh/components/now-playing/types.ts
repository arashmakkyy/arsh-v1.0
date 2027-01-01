export interface NowPlayingTrack {
  id: string;
  title: string;
  artist: string;
  /** Duration in seconds. */
  duration: number;
  artwork: string;
  artworkAlt?: string;
}

export interface NowPlayingLabels {
  expand: string;
  collapse: string;
  previous: string;
  next: string;
  play: string;
  pause: string;
  position: string;
  playing: string;
  paused: string;
}

export const DEFAULT_LABELS: NowPlayingLabels = {
  expand: "Expand player",
  collapse: "Collapse player",
  previous: "Previous track",
  next: "Next track",
  play: "Play",
  pause: "Pause",
  position: "Position",
  playing: "playing",
  paused: "paused",
};

export interface NowPlayingProps {
  tracks: NowPlayingTrack[];
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  playing?: boolean;
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  /**
   * Position in seconds from real audio. The built-in clock keeps the
   * waveform moving between updates; each new value corrects it.
   * Ignored while the waveform is being dragged.
   */
  currentTime?: number;
  onSeek?: (seconds: number) => void;
  defaultExpanded?: boolean;
  label?: string;
  labels?: Partial<NowPlayingLabels>;
  className?: string;
}

export function formatTime(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}
