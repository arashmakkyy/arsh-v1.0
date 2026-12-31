import {
  formatGrowth,
  type SmallMultiplesSeries,
  type SmallMultiplesSort,
} from "./data";

/** Visually hidden data table mirroring the panels at the current period. */
export function SummaryTable({
  title,
  periodLabel,
  sort,
  compareLabel,
  ordered,
  growths,
  flatThreshold,
  activeIndex,
  formatValue,
}: {
  title: string;
  periodLabel: string;
  sort: SmallMultiplesSort;
  compareLabel: string;
  ordered: SmallMultiplesSeries[];
  growths: Map<string, number>;
  flatThreshold: number;
  activeIndex: number;
  formatValue: (value: number) => string;
}) {
  return (
    <div className="sr-only">
      <table>
        <caption>
          {title}, {periodLabel}, sorted by {sort === "latest" ? "latest value" : sort}
        </caption>
        <thead>
          <tr>
            <th scope="col">Series</th>
            <th scope="col">Value</th>
            <th scope="col">Growth vs {compareLabel}</th>
            <th scope="col">Trend</th>
          </tr>
        </thead>
        <tbody>
          {ordered.map((item) => {
            const growth = growths.get(item.id) ?? 0;
            const flat = Math.abs(growth) < flatThreshold;
            return (
              <tr key={item.id}>
                <th scope="row">{item.name}</th>
                <td>{formatValue(item.values[activeIndex] ?? 0)}</td>
                <td>{formatGrowth(growth)}</td>
                <td>{flat ? "Flat" : growth >= 0 ? "Rising" : "Falling"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
