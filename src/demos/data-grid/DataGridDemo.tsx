import { RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { DataGrid, type DataGridColumn, type DataGridRow } from "../../components/arsh/components/data-grid";

const OWNERS = [
  "Owen Park",
  "Tyler Hayes",
  "Marcus Johnson",
  "Daniel Kim",
  "Noah Bennett",
  "Emma Collins",
  "Priya Raman",
  "Hannah Walsh",
];
const REGIONS = ["North America", "Europe", "Asia Pacific", "Latin America"];
const STAGES = ["Discovery", "Proposal", "Negotiation", "Committed", "Closed won", "Closed lost"];
const CLIENTS = [
  "Northwind", "Lumen", "Cedar", "Brightline", "Harbor", "Pinecrest", "Atlas", "Summit",
  "Fieldstone", "Marigold", "Keystone", "Redwood", "Bluebird", "Copper Creek", "Silverline",
  "Oakridge", "Juniper", "Westbrook", "Alder", "Beacon", "Cascade", "Driftwood", "Elmwood",
  "Fairview", "Granite", "Holloway", "Ironwood", "Jasper", "Kestrel", "Larkspur", "Meadow",
  "Northerly", "Onyx", "Pembroke", "Quarry", "Ridgeway", "Solace", "Tamarack", "Umber", "Vale",
];
const ORB_HUES: Record<string, [number, number]> = {
  "Owen Park": [168, 205],
  "Tyler Hayes": [8, 205],
  "Marcus Johnson": [140, 175],
  "Daniel Kim": [215, 260],
  "Noah Bennett": [255, 215],
  "Emma Collins": [330, 20],
  "Priya Raman": [285, 330],
  "Hannah Walsh": [45, 95],
};

function OwnerOrb({ name }: { name: string }) {
  const [h1, h2] = ORB_HUES[name] ?? [210, 260];
  const id = `orb-${name.replace(/\s/g, "")}`;
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden className="shrink-0">
        <defs>
          <radialGradient id={id} cx="35%" cy="28%" r="85%">
            <stop offset="0%" stopColor={`oklch(94% 0.03 ${h1})`} />
            <stop offset="45%" stopColor={`oklch(85% 0.055 ${h1})`} />
            <stop offset="100%" stopColor={`oklch(71% 0.075 ${h2})`} />
          </radialGradient>
        </defs>
        <circle cx="13" cy="13" r="12" fill={`url(#${id})`} />
        <path d="M4.6 7.2 A10.6 10.6 0 0 0 4.6 18.8" fill="none" stroke="oklch(100% 0 0 / 0.5)" strokeWidth="1.6" strokeLinecap="round" />
        <ellipse cx="9.5" cy="12.5" rx="1.7" ry="7.5" fill="oklch(100% 0 0 / 0.16)" transform="rotate(8 9.5 12.5)" />
        <ellipse cx="9" cy="7" rx="4" ry="2.2" fill="oklch(100% 0 0 / 0.38)" transform="rotate(-24 9 7)" />
        <circle cx="13" cy="13" r="11.6" fill="none" stroke="oklch(0% 0 0 / 0.09)" />
      </svg>
      <span className="truncate">{name}</span>
    </span>
  );
}

const FIRST: [string, string, string, string, number, number, number, string][] = [
  ["Northwind", "Owen Park", "Latin America", "Closed won", 40, 9600, 49, "2026-09-23"],
  ["Lumen", "Tyler Hayes", "Europe", "Closed won", 105, 37800, 90, "2027-08-28"],
  ["Cedar", "Tyler Hayes", "Latin America", "Proposal", 230, 96600, 64, "2026-10-21"],
  ["Brightline", "Marcus Johnson", "Asia Pacific", "Proposal", 115, 41400, 78, "2026-09-23"],
  ["Harbor", "Daniel Kim", "Latin America", "Committed", 10, 4200, 72, "2027-04-05"],
  ["Pinecrest", "Marcus Johnson", "Europe", "Closed won", 470, 169200, 72, "2027-03-25"],
  ["Atlas", "Noah Bennett", "Latin America", "Discovery", 45, 16200, 95, "2026-09-13"],
  ["Summit", "Owen Park", "Asia Pacific", "Negotiation", 255, 107100, 93, "2026-10-05"],
  ["Fieldstone", "Marcus Johnson", "Europe", "Discovery", 660, 237600, 82, "2027-02-04"],
  ["Marigold", "Noah Bennett", "Europe", "Negotiation", 175, 73500, 44, "2027-03-10"],
  ["Keystone", "Emma Collins", "Asia Pacific", "Discovery", 15, 4500, 76, "2026-09-19"],
  ["Redwood", "Priya Raman", "North America", "Discovery", 230, 55200, 89, "2026-12-21"],
  ["Bluebird", "Owen Park", "North America", "Negotiation", 730, 219000, 75, "2027-05-14"],
  ["Copper Creek", "Marcus Johnson", "North America", "Discovery", 140, 42000, 80, "2026-10-20"],
  ["Silverline", "Hannah Walsh", "Europe", "Closed won", 510, 153000, 78, "2027-08-10"],
  ["Oakridge", "Owen Park", "North America", "Committed", 125, 52500, 72, "2027-05-15"],
];

function seeded(seed: number) {
  let s = seed;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildRows(): DataGridRow[] {
  const rand = seeded(3238);
  const rows: DataGridRow[] = FIRST.map(([client, owner, region, stage, seats, arr, health, renews], i) => ({
    id: `r${i + 1}`,
    client,
    owner,
    region,
    stage,
    seats,
    arr,
    health,
    renews,
  }));
  const units = [240, 300, 360, 420];
  for (let i = FIRST.length; i < 10000; i++) {
    const client = CLIENTS[Math.floor(rand() * CLIENTS.length)]!;
    const owner = OWNERS[Math.floor(rand() * OWNERS.length)]!;
    const region = REGIONS[Math.floor(rand() * REGIONS.length)]!;
    const stage = STAGES[Math.floor(rand() * STAGES.length)]!;
    const seats = 10 + 5 * Math.floor(Math.pow(rand(), 2.2) * 150);
    const arr = seats * units[Math.floor(rand() * 4)]!;
    const health = 38 + Math.floor(rand() * 60);
    const day = new Date(Date.UTC(2026, 8, 1) + Math.floor(rand() * 365) * 86400000)
      .toISOString()
      .slice(0, 10);
    rows.push({ id: `r${i + 1}`, client, owner, region, stage, seats, arr, health, renews: day });
  }
  return rows;
}

const COLUMNS: DataGridColumn[] = [
  { key: "client", label: "Client", width: 188, pinned: true },
  {
    key: "owner",
    label: "Owner",
    width: 172,
    renderCell: (value) => <OwnerOrb name={String(value ?? "")} />,
  },
  { key: "region", label: "Region", type: "select", options: REGIONS, width: 144 },
  { key: "stage", label: "Stage", type: "select", options: STAGES, width: 132 },
  { key: "seats", label: "Seats", type: "number", width: 96 },
  { key: "arr", label: "ARR", type: "currency", width: 128 },
  { key: "health", label: "Health", type: "percent", width: 104 },
  { key: "renews", label: "Renews", type: "date", width: 132 },
];

export function DataGridDemo() {
  const initial = useMemo(buildRows, []);
  const [rows, setRows] = useState(initial);
  const [nonce, setNonce] = useState(0);
  return (
    <div data-accent="blue" className="flex h-full w-full items-start justify-center bg-background pt-10 pb-8">
      <div className="w-full max-w-[744px]">
        <div className="flex items-center justify-between px-6 pb-3 min-[760px]:px-1">
          <h2 className="font-display text-sm font-medium tracking-tight">Renewals</h2>
          <button
            type="button"
            className="flex h-8 items-center gap-1.5 rounded-[13px] border border-border-subtle bg-surface-muted px-3 text-[13px] font-medium text-secondary transition-colors hover:bg-surface [&_svg]:size-3.5"
            onClick={() => {
              setRows(initial);
              setNonce((n) => n + 1);
            }}
          >
            <RotateCcw /> Reset
          </button>
        </div>
        <DataGrid
          key={nonce}
          label="Renewals"
          columns={COLUMNS}
          rows={rows}
          onRowsChange={setRows}
          defaultDensity="comfortable"
          maxHeight={440}
          exportFormats={["csv", "xlsx"]}
          className="max-[759px]:rounded-none max-[759px]:border-x-0"
        />
      </div>
    </div>
  );
}
