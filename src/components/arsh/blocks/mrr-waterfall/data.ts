export interface MrrAccount {
  name: string;
  amount: number;
  detail: string;
}

export type MrrMovementKind = "start" | "gain" | "loss" | "end";

export interface MrrMovement {
  id: string;
  kind: MrrMovementKind;
  axis: string;
  shortAxis: string;
  title: string;
  /** Signed movement amount; for start/end this is the absolute MRR level. */
  amount: number;
  accounts: number;
  meta: string;
  rows: MrrAccount[];
}

export interface MrrPeriod {
  id: string;
  label: string;
  range: string;
  headline: string;
  since: string;
  stats: { nrr: number; quickRatio: number; logoChurn: number };
  movements: MrrMovement[];
}

const r = (name: string, amount: number, detail: string): MrrAccount => ({ name, amount, detail });
const tiers = (e: [number, number], s: [number, number], g: [number, number], st: [number, number]): MrrAccount[] => [
  r("Enterprise", e[0], `${e[1]} accounts`),
  r("Scale", s[0], `${s[1]} accounts`),
  r("Growth", g[0], `${g[1]} accounts`),
  r("Starter", st[0], `${st[1]} accounts`),
];

const TIER_JUL1 = tiers([151200, 22], [137760, 164], [96880, 486], [26540, 569]);
const TIER_JUL31 = tiers([156900, 23], [144120, 171], [101450, 503], [28330, 579]);
const TIER_AUG31 = tiers([158300, 23], [149660, 178], [105230, 511], [28890, 575]);
const TIER_SEP30 = tiers([167400, 25], [157980, 186], [110820, 531], [29450, 595]);

type MoveSpec = [number, number, MrrAccount[]];
function movements(
  start: MoveSpec & { meta: string },
  end: MoveSpec & { meta: string },
  moves: [MoveSpec, MoveSpec, MoveSpec, MoveSpec, MoveSpec],
): MrrMovement[] {
  const defs: [string, MrrMovementKind, string, string, string, string][] = [
    ["start", "start", "Start", "Start", "Starting MRR", start.meta],
    ["new", "gain", "New", "New", "New business", "new accounts"],
    ["expansion", "gain", "Expansion", "Exp.", "Expansion", "accounts expanded"],
    ["reactivation", "gain", "Reactivation", "React.", "Reactivation", "accounts came back"],
    ["contraction", "loss", "Contraction", "Contr.", "Contraction", "accounts downgraded"],
    ["churn", "loss", "Churn", "Churn", "Churn", "accounts cancelled"],
    ["end", "end", "End", "End", "Ending MRR", end.meta],
  ];
  const specs: MoveSpec[] = [start, ...moves, end];
  return defs.map(([id, kind, axis, shortAxis, title, meta], i) => ({
    id, kind, axis, shortAxis, title, meta,
    amount: specs[i]![0], accounts: specs[i]![1], rows: specs[i]![2],
  }));
}

export const SAMPLE_PERIODS: MrrPeriod[] = [
  {
    id: "jul", label: "Jul", range: "All plans · Jul 1 – 31, 2025",
    headline: "Ending MRR on Jul 31", since: "since Jul 1",
    stats: { nrr: 99.4, quickRatio: 2.51, logoChurn: 3.1 },
    movements: movements(
      Object.assign([412380, 1241, TIER_JUL1] as MoveSpec, { meta: "paying accounts on Jul 1" }),
      Object.assign([430800, 1276, TIER_JUL31] as MoveSpec, { meta: "paying accounts on Jul 31" }),
      [
        [18640, 64, [r("Halcyon Health", 4800, "Enterprise, annual"), r("Kestrel Freight", 1740, "Scale, 60 seats"), r("Juniper Legal", 1310, "Scale, 45 seats"), r("Oakridge Schools", 990, "Growth, 30 seats"), r("Other accounts", 9800, "60 accounts")]],
        [9870, 41, [r("Brightwater Labs", 1520, "Growth to Scale"), r("Tessellate", 1160, "Added 40 seats"), r("Quillon Bank", 900, "Added audit logs"), r("Pinecrest Realty", 725, "Added 25 seats"), r("Other accounts", 5565, "37 accounts")]],
        [2140, 9, [r("Fathom Studio", 597, "Back after 4 months, Growth"), r("Vireo Travel", 398, "Back after 7 months, Growth"), r("Bramble Foods", 245, "Back after 2 months, Starter"), r("Other accounts", 900, "6 accounts")]],
        [-4310, 19, [r("Castor Mobility", -1080, "Scale to Growth"), r("Sable Insurance", -870, "Removed 30 seats"), r("Lattice Robotics", -400, "Removed SSO add-on"), r("Other accounts", -1960, "16 accounts")]],
        [-7920, 38, [r("Copperline Energy", -1990, "Moved to an in-house tool"), r("Monarch Dental Group", -1195, "Budget cut"), r("Wren & Wolfe", -796, "Acquired by Rhodes Group"), r("Arbor & Finch", -398, "Went back to spreadsheets"), r("Other accounts", -3541, "34 accounts")]],
      ],
    ),
  },
  {
    id: "aug", label: "Aug", range: "All plans · Aug 1 – 31, 2025",
    headline: "Ending MRR on Aug 31", since: "since Aug 1",
    stats: { nrr: 98.8, quickRatio: 1.63, logoChurn: 3.7 },
    movements: movements(
      Object.assign([430800, 1276, TIER_JUL31] as MoveSpec, { meta: "paying accounts on Aug 1" }),
      Object.assign([442080, 1287, TIER_AUG31] as MoveSpec, { meta: "paying accounts on Aug 31" }),
      [
        [15210, 52, [r("Northpeak Logistics", 5200, "Enterprise, annual"), r("Solace Clinics", 1450, "Scale, 50 seats"), r("Harbor Cooperative", 1040, "Growth, 35 seats"), r("Ember Coffee", 597, "Growth, 20 seats"), r("Other accounts", 6923, "48 accounts")]],
        [12460, 48, [r("Halcyon Health", 2400, "Added 120 seats"), r("Tessellate", 1380, "Growth to Scale"), r("Kestrel Freight", 870, "Added 30 seats"), r("Oakridge Schools", 600, "Added data retention"), r("Other accounts", 7210, "44 accounts")]],
        [1380, 6, [r("Cobalt Studio", 398, "Back after 6 months, Growth"), r("Ferris Outdoor", 196, "Back after 3 months, Starter"), r("Other accounts", 786, "4 accounts")]],
        [-6040, 26, [r("Quillon Bank", -1660, "Scale to Growth"), r("Juniper Legal", -580, "Removed 20 seats"), r("Brightwater Labs", -450, "Removed audit logs"), r("Other accounts", -3350, "23 accounts")]],
        [-11730, 47, [r("Atlas Freightways", -3980, "Consolidated vendors"), r("Sable Insurance", -1470, "Budget cut"), r("Morrow Architects", -796, "Moved to a competitor"), r("Tidewater Fitness", -398, "Closed the business"), r("Other accounts", -5086, "43 accounts")]],
      ],
    ),
  },
  {
    id: "sep", label: "Sep", range: "All plans · Sep 1 – 30, 2025",
    headline: "Ending MRR on Sep 30", since: "since Sep 1",
    stats: { nrr: 99.6, quickRatio: 3.27, logoChurn: 2.6 },
    movements: movements(
      Object.assign([442080, 1287, TIER_AUG31] as MoveSpec, { meta: "paying accounts on Sep 1" }),
      Object.assign([465650, 1337, TIER_SEP30] as MoveSpec, { meta: "paying accounts on Sep 30" }),
      [
        [21950, 71, [r("Granite Mutual", 6400, "Enterprise, annual"), r("Orchard Health", 2320, "Scale, 80 seats"), r("Pioneer Robotics", 1595, "Scale, 55 seats"), r("Lark & Co", 750, "Growth, 25 seats"), r("Other accounts", 10885, "67 accounts")]],
        [8730, 36, [r("Northpeak Logistics", 1200, "Added 60 seats"), r("Solace Clinics", 1090, "Growth to Scale"), r("Halcyon Health", 800, "Added SSO"), r("Other accounts", 5640, "33 accounts")]],
        [3260, 12, [r("Copperline Energy", 1990, "Back after 2 months, Scale"), r("Arbor & Finch", 398, "Back after 2 months, Growth"), r("Marlow Books", 147, "Back after 9 months, Starter"), r("Other accounts", 725, "9 accounts")]],
        [-3480, 15, [r("Kestrel Freight", -435, "Removed 15 seats"), r("Harbor Cooperative", -350, "Growth to Starter"), r("Pinecrest Realty", -300, "Removed SSO add-on"), r("Other accounts", -2395, "12 accounts")]],
        [-6890, 33, [r("Castor Mobility", -1020, "Moved to a competitor"), r("Ember Coffee", -597, "Budget cut"), r("Vireo Travel", -398, "Seasonal pause"), r("Other accounts", -4875, "30 accounts")]],
      ],
    ),
  },
  {
    id: "q3", label: "Q3", range: "All plans · Jul 1 – Sep 30, 2025",
    headline: "Ending MRR on Sep 30", since: "since Jul 1",
    stats: { nrr: 97.7, quickRatio: 2.32, logoChurn: 9.5 },
    movements: movements(
      Object.assign([412380, 1241, TIER_JUL1] as MoveSpec, { meta: "paying accounts on Jul 1" }),
      Object.assign([465650, 1337, TIER_SEP30] as MoveSpec, { meta: "paying accounts on Sep 30" }),
      [
        [55800, 187, [r("Granite Mutual", 6400, "Sep · Enterprise, annual"), r("Northpeak Logistics", 5200, "Aug · Enterprise, annual"), r("Halcyon Health", 4800, "Jul · Enterprise, annual"), r("Orchard Health", 2320, "Sep · Scale, 80 seats"), r("Kestrel Freight", 1740, "Jul · Scale, 60 seats"), r("Other accounts", 35340, "182 accounts")]],
        [31060, 123, [r("Halcyon Health", 3200, "Aug and Sep · 2 changes"), r("Tessellate", 2540, "Jul and Aug · 2 changes"), r("Brightwater Labs", 1520, "Jul · Growth to Scale"), r("Northpeak Logistics", 1200, "Sep · Added 60 seats"), r("Solace Clinics", 1090, "Sep · Growth to Scale"), r("Other accounts", 21510, "118 accounts")]],
        [6780, 27, [r("Copperline Energy", 1990, "Sep · Back after 2 months, Scale"), r("Fathom Studio", 597, "Jul · Back after 4 months, Growth"), r("Vireo Travel", 398, "Jul · Back after 7 months, Growth"), r("Cobalt Studio", 398, "Aug · Back after 6 months, Growth"), r("Arbor & Finch", 398, "Sep · Back after 2 months, Growth"), r("Other accounts", 2999, "22 accounts")]],
        [-13830, 60, [r("Quillon Bank", -1660, "Aug · Scale to Growth"), r("Castor Mobility", -1080, "Jul · Scale to Growth"), r("Sable Insurance", -870, "Jul · Removed 30 seats"), r("Juniper Legal", -580, "Aug · Removed 20 seats"), r("Brightwater Labs", -450, "Aug · Removed audit logs"), r("Other accounts", -9190, "55 accounts")]],
        [-26540, 118, [r("Atlas Freightways", -3980, "Aug · Consolidated vendors"), r("Copperline Energy", -1990, "Jul · Moved to an in-house tool"), r("Sable Insurance", -1470, "Aug · Budget cut"), r("Monarch Dental Group", -1195, "Jul · Budget cut"), r("Castor Mobility", -1020, "Sep · Moved to a competitor"), r("Other accounts", -16885, "113 accounts")]],
      ],
    ),
  },
];
