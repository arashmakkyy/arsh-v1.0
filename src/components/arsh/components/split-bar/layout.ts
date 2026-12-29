import {
  insideLabelWidth,
  measureText,
  outsideLabelWidth,
  placeOutsideLabels,
  SHARE_FONT,
  type PlacedSegment,
} from "./math";

/** Whether a segment's label sits inside with its name, inside as share only, or outside. */
export function fitFor(
  placed: PlacedSegment,
  barWidth: number,
  shareText: (share: number) => string,
): "name" | "share" | "none" {
  const widthPx = (placed.end - placed.start) * barWidth;
  const text = shareText(placed.share);
  if (widthPx >= insideLabelWidth(placed.segment.label, text) + 24) return "name";
  if (widthPx >= measureText(text, SHARE_FONT) + 18) return "share";
  return "none";
}

/** Outside-lane placements for the segments whose labels did not fit inside. */
export function computeOutside(
  placed: PlacedSegment[],
  barWidth: number,
  shareText: (share: number) => string,
) {
  const items = placed
    .filter((p) => fitFor(p, barWidth, shareText) === "none")
    .map((p) => ({
      id: p.segment.id,
      centre: ((p.start + p.end) / 2) * barWidth,
      width: outsideLabelWidth(p.segment.label, shareText(p.share)),
    }));
  return {
    placements: placeOutsideLabels(items, barWidth),
    segmentCentres: new Map(items.map((item) => [item.id, item.centre])),
    labels: new Map(
      placed.map((p) => [
        p.segment.id,
        { name: p.segment.label, shareText: shareText(p.share), share: p.share },
      ]),
    ),
  };
}
