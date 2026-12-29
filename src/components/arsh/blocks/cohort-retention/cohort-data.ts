import type { CohortSegment } from "./types";

// Sample cohort sizes and retained counts per month since signup.
// Replace simulate() with real cohort sizes and retained counts; rates,
// averages, headline figures and deltas are derived from them.
export function simulate(): CohortSegment[] {
  return SEGMENTS;
}

const SEGMENTS: CohortSegment[] = [
  {
    id: "all",
    label: "All",
    cohorts: [
      { label: "Aug 2025", size: 360, retained: [261, 225, 199, 181, 167, 155, 151, 146, 142, 140, 139, 137] },
      { label: "Sep 2025", size: 386, retained: [286, 242, 214, 195, 182, 172, 166, 158, 158, 154, 151, null] },
      { label: "Oct 2025", size: 402, retained: [298, 256, 224, 205, 187, 176, 173, 169, 161, 158, null, null] },
      { label: "Nov 2025", size: 416, retained: [310, 269, 238, 219, 198, 192, 185, 176, 169, null, null, null] },
      { label: "Dec 2025", size: 395, retained: [301, 259, 230, 209, 195, 187, 176, 174, null, null, null, null] },
      { label: "Jan 2026", size: 398, retained: [285, 250, 226, 205, 193, 183, 174, null, null, null, null, null] },
      { label: "Feb 2026", size: 461, retained: [353, 309, 271, 249, 232, 222, null, null, null, null, null, null] },
      { label: "Mar 2026", size: 434, retained: [333, 293, 260, 234, 220, null, null, null, null, null, null, null] },
      { label: "Apr 2026", size: 459, retained: [361, 313, 278, 251, null, null, null, null, null, null, null, null] },
      { label: "May 2026", size: 502, retained: [392, 338, 300, null, null, null, null, null, null, null, null, null] },
      { label: "Jun 2026", size: 495, retained: [388, 343, null, null, null, null, null, null, null, null, null, null] },
      { label: "Jul 2026", size: 491, retained: [392, null, null, null, null, null, null, null, null, null, null, null] },
    ],
  },
  {
    id: "self-serve",
    label: "Self-serve",
    cohorts: [
      { label: "Aug 2025", size: 301, retained: [207, 173, 149, 133, 120, 109, 106, 102, 98, 96, 96, 94] },
      { label: "Sep 2025", size: 319, retained: [223, 183, 157, 140, 128, 119, 114, 107, 107, 104, 102, null] },
      { label: "Oct 2025", size: 339, retained: [240, 200, 170, 153, 137, 126, 124, 121, 113, 110, null, null] },
      { label: "Nov 2025", size: 344, retained: [243, 204, 176, 159, 140, 135, 128, 121, 115, null, null, null] },
      { label: "Dec 2025", size: 319, retained: [230, 191, 165, 145, 134, 127, 116, 115, null, null, null, null] },
      { label: "Jan 2026", size: 327, retained: [218, 186, 165, 146, 135, 126, 119, null, null, null, null, null] },
      { label: "Feb 2026", size: 377, retained: [274, 233, 198, 178, 162, 155, null, null, null, null, null, null] },
      { label: "Mar 2026", size: 353, retained: [257, 219, 190, 166, 154, null, null, null, null, null, null, null] },
      { label: "Apr 2026", size: 376, retained: [282, 237, 205, 181, null, null, null, null, null, null, null, null] },
      { label: "May 2026", size: 421, retained: [316, 265, 229, null, null, null, null, null, null, null, null, null] },
      { label: "Jun 2026", size: 406, retained: [303, 262, null, null, null, null, null, null, null, null, null, null] },
      { label: "Jul 2026", size: 402, retained: [306, null, null, null, null, null, null, null, null, null, null, null] },
    ],
  },
  {
    id: "sales-led",
    label: "Sales-led",
    cohorts: [
      { label: "Aug 2025", size: 59, retained: [54, 52, 50, 48, 47, 46, 45, 44, 44, 44, 43, 43] },
      { label: "Sep 2025", size: 67, retained: [63, 59, 57, 55, 54, 53, 52, 51, 51, 50, 49, null] },
      { label: "Oct 2025", size: 63, retained: [58, 56, 54, 52, 50, 50, 49, 48, 48, 48, null, null] },
      { label: "Nov 2025", size: 72, retained: [67, 65, 62, 60, 58, 57, 57, 55, 54, null, null, null] },
      { label: "Dec 2025", size: 76, retained: [71, 68, 65, 64, 61, 60, 60, 59, null, null, null, null] },
      { label: "Jan 2026", size: 71, retained: [67, 64, 61, 59, 58, 57, 55, null, null, null, null, null] },
      { label: "Feb 2026", size: 84, retained: [79, 76, 73, 71, 70, 67, null, null, null, null, null, null] },
      { label: "Mar 2026", size: 81, retained: [76, 74, 70, 68, 66, null, null, null, null, null, null, null] },
      { label: "Apr 2026", size: 83, retained: [79, 76, 73, 70, null, null, null, null, null, null, null, null] },
      { label: "May 2026", size: 81, retained: [76, 73, 71, null, null, null, null, null, null, null, null, null] },
      { label: "Jun 2026", size: 89, retained: [85, 81, null, null, null, null, null, null, null, null, null, null] },
      { label: "Jul 2026", size: 89, retained: [86, null, null, null, null, null, null, null, null, null, null, null] },
    ],
  },];

export const MONTHS = 12;

export function rate(cohort: { size: number; retained: (number | null)[] }, month: number): number | null {
  const kept = cohort.retained[month];
  return kept == null ? null : (kept / cohort.size) * 100;
}

/** Size-weighted average retention for a month across the given cohort rows. */
export function weightedRate(segment: CohortSegment, month: number, rows?: number[]): number {
  let kept = 0;
  let size = 0;
  segment.cohorts.forEach((cohort, i) => {
    if (rows && !rows.includes(i)) return;
    const value = cohort.retained[month];
    if (value == null) return;
    kept += value;
    size += cohort.size;
  });
  return size === 0 ? 0 : (kept / size) * 100;
}

/**
 * Latest three measured cohorts vs the first three, in percentage points.
 * Each cohort counts equally (mean of cohort rates, not size-weighted):
 * that is what reproduces the reference figures (e.g. Self-serve month 6
 * +2.9, Sales-led month 6 +0.9; size-weighting would give +3.0 / +0.8).
 */
export function delta(segment: CohortSegment, month: number): number {
  const rates = segment.cohorts
    .map((cohort) => rate(cohort, month))
    .filter((value): value is number => value != null);
  const mean = (values: number[]) =>
    values.reduce((sum, value) => sum + value, 0) / values.length;
  return mean(rates.slice(-3)) - mean(rates.slice(0, 3));
}

export function totalSize(segment: CohortSegment): number {
  return segment.cohorts.reduce((sum, cohort) => sum + cohort.size, 0);
}
