export interface ManifestoSignatory {
  name: string;
  role?: string;
}

export interface ManifestoScrollLabels {
  /** Accessible name of the root section. */
  region: string;
  /** Accessible name of the focusable scroll frame in container mode. */
  scrollRegion: string;
  /** Accessible name prefix of the drawn signature image. */
  signed: string;
}

export interface ManifestoScrollProps {
  /**
   * Sentences in reading order. Wrap a phrase in asterisks to keep it
   * highlighted once its sentence locks, e.g. "We build for people who *ship.*"
   */
  sentences?: string[];
  /** Who signs it, shown under the drawn signature. */
  signatory?: ManifestoSignatory;
  /** container scrolls inside its own frame; page pins to the viewport. */
  scroll?: "container" | "page";
  /** Scroll distance as a multiple of the frame height. */
  length?: number;
  /** Called with the number of locked sentences whenever it changes. */
  onLockedChange?: (count: number) => void;
  labels?: Partial<ManifestoScrollLabels>;
  className?: string;
}
