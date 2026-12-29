import { formatFull, formatPct } from "./funnel-math";
import type { FunnelModel } from "./funnel-math";
import { STRINGS } from "./parts";
import type { FunnelSegment, FunnelStage } from "./types";

interface SrProps {
  label: string;
  unit: string;
  stages: FunnelStage[];
  segments?: FunnelSegment[];
  model: FunnelModel;
  formatValue?: (value: number) => string;
}

/** Visually hidden summary + full data table. */
export function SrData({ label, unit, stages, segments, model, formatValue }: SrProps) {
  const full = formatValue ?? formatFull;
  const { shown, segValues, isolated, split } = model;
  const viewName = split
    ? STRINGS.bySegment
    : isolated >= 0 && segments
      ? (segments[isolated]?.label ?? STRINGS.all)
      : STRINGS.all;
  const cell = (value: number) => `${full(value)}${unit ? ` ${unit}` : ""}`;
  const summary = `${label}, ${viewName}. ${stages
    .map((stage, i) => `${stage.label} ${cell(shown[i] ?? 0)}`)
    .join(", ")}. ${STRINGS.reachLast(formatPct((shown[shown.length - 1] ?? 0) / Math.max(1, shown[0] ?? 1)))}`;
  return (
    <>
      <p className="sr-only">{summary}</p>
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">{STRINGS.step}</th>
              {(segments ?? []).map((seg) => (
                <th key={seg.key} scope="col">
                  {seg.label}
                </th>
              ))}
              <th scope="col">{STRINGS.shownTotal}</th>
              <th scope="col">{STRINGS.keptPrevious}</th>
              <th scope="col">{STRINGS.ofFirst}</th>
            </tr>
          </thead>
          <tbody>
            {stages.map((stage, i) => (
              <tr key={stage.key}>
                <th scope="row">{stage.label}</th>
                {(segments ?? []).map((seg, s) => (
                  <td key={seg.key}>{cell(segValues[s]?.[i] ?? 0)}</td>
                ))}
                <td>{cell(shown[i] ?? 0)}</td>
                <td>
                  {i === 0
                    ? "100%"
                    : formatPct((shown[i] ?? 0) / Math.max(1, shown[i - 1] ?? 1))}
                </td>
                <td>{formatPct((shown[i] ?? 0) / Math.max(1, shown[0] ?? 1))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
