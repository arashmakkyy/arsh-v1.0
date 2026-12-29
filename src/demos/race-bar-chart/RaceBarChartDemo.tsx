import {
  RaceBarChart,
  type RaceFrame,
  type RaceGroup,
  type RaceItem,
} from "../../components/arsh/components/race-bar-chart";

const GROUPS: RaceGroup[] = [
  { id: "furniture", label: "Furniture" },
  { id: "lighting", label: "Lighting" },
  { id: "textiles", label: "Textiles" },
  { id: "tableware", label: "Tableware" },
];

const ITEMS: RaceItem[] = [
  { id: "chair", label: "Oak lounge chair", group: "furniture" },
  { id: "throw", label: "Linen throw", group: "textiles" },
  { id: "mushroom", label: "Mushroom lamp", group: "lighting" },
  { id: "carafe", label: "Glass carafe", group: "tableware" },
  { id: "cups", label: "Stoneware cups", group: "tableware" },
  { id: "bowls", label: "Stacked bowls", group: "tableware" },
  { id: "ceramic", label: "Ceramic lamp", group: "lighting" },
  { id: "sideboard", label: "Walnut sideboard", group: "furniture" },
  { id: "pillow", label: "Striped pillow", group: "textiles" },
  { id: "rug", label: "Wool rug", group: "textiles" },
];

// Cumulative revenue (thousands of dollars) by month, 2025.
const SERIES: Record<string, number[]> = {
  chair: [14, 30, 52, 86, 138, 208, 296, 400, 520, 658, 814, 992],
  throw: [92, 170, 222, 256, 280, 296, 310, 326, 352, 400, 480, 598],
  mushroom: [66, 128, 186, 240, 291, 339, 385, 435, 492, 560, 638, 728],
  carafe: [10, 22, 40, 70, 122, 206, 304, 394, 448, 474, 492, 522],
  cups: [44, 86, 130, 171, 213, 253, 291, 331, 373, 418, 470, 540],
  bowls: [27, 53, 81, 110, 137, 165, 191, 218, 247, 277, 313, 360],
  ceramic: [18, 38, 59, 79, 101, 122, 144, 168, 194, 222, 253, 287],
  sideboard: [75, 138, 195, 246, 291, 330, 366, 399, 438, 483, 534, 588],
  pillow: [10, 21, 34, 50, 67, 85, 104, 121, 137, 153, 171, 194],
  rug: [40, 74, 102, 122, 137, 148, 157, 168, 186, 216, 256, 306],
};

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const FRAMES: RaceFrame[] = MONTHS.map((period, index) => ({
  period,
  values: Object.fromEntries(
    ITEMS.map((item) => [item.id, (SERIES[item.id]?.[index] ?? 0) * 1000]),
  ),
}));

const formatMoney = (value: number): string =>
  value >= 1_000_000
    ? `$${(value / 1_000_000).toFixed(2)}M`
    : `$${Math.round(value / 1000)}K`;

export function RaceBarChartDemo() {
  return (
    <div
      data-accent="blue"
      className="grid min-h-full w-full place-items-center bg-[color-mix(in_oklab,var(--foreground)_1%,var(--surface))] p-6 text-foreground sm:p-8"
    >
      <section className="w-full max-w-[720px] p-[18px_16px] sm:rounded-[24px] sm:border sm:border-border sm:bg-surface sm:p-5">
        <div>
          <h3 className="font-display text-sm font-medium leading-[15px] tracking-[-0.42px]">
            Revenue by product
          </h3>
          <p className="mt-[2px] text-[13px] leading-[1.45] text-muted">Year to date, 2025</p>
        </div>
        <div className="mt-[18px]">
          <RaceBarChart
            items={ITEMS}
            frames={FRAMES}
            groups={GROUPS}
            bars={6}
            highlight="chair"
            formatValue={formatMoney}
            label="Revenue by product, year to date 2025"
          />
        </div>
      </section>
    </div>
  );
}
