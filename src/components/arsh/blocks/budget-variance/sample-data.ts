import type { BudgetDepartment, BudgetPeriod } from "./types";

export const budgetPeriods: BudgetPeriod[] = [
  { id: "month", label: "Month", description: "September 2026", phrase: "in September" },
  {
    id: "quarter",
    label: "Quarter",
    description: "Q3 2026, July to September",
    phrase: "in the third quarter",
  },
  {
    id: "ytd",
    label: "Year to date",
    description: "January to September 2026",
    phrase: "so far this year",
  },
];

type Amounts = [month: number, quarter: number, ytd: number];
const line = (id: string, name: string, budget: Amounts, actual: Amounts) => ({
  id,
  name,
  budget: { month: budget[0], quarter: budget[1], ytd: budget[2] },
  actual: { month: actual[0], quarter: actual[1], ytd: actual[2] },
});

export const budgetDepartments: BudgetDepartment[] = [
  {
    id: "engineering",
    name: "Engineering",
    owner: { name: "Nathan Cole" },
    lines: [
      line("salaries", "Salaries and benefits", [1035000, 3090000, 9074000], [993600, 2956080, 8790200]),
      line("cloud", "Cloud infrastructure", [182000, 546000, 1638000], [216580, 633370, 1785400]),
      line("contractors", "Contractors", [96000, 288000, 864000], [93120, 300470, 872600]),
      line("software", "Software and tools", [48000, 144000, 432000], [50880, 151670, 444500]),
      line("travel", "Travel", [12000, 36000, 108000], [14880, 32630, 88100]),
    ],
  },
  {
    id: "sales",
    name: "Sales",
    owner: { name: "Tyler Hayes" },
    lines: [
      line("salaries", "Salaries and commissions", [612000, 1836000, 5508000], [667080, 1891100, 5550800]),
      line("travel", "Travel and client events", [64000, 192000, 576000], [75520, 185600, 566400]),
      line("tools", "Sales tools", [38000, 114000, 342000], [38380, 115100, 344300]),
      line("referrals", "Partner referrals", [42000, 126000, 378000], [52920, 137800, 337300]),
    ],
  },
  {
    id: "marketing",
    name: "Marketing",
    owner: { name: "Ava Mitchell" },
    lines: [
      line("paid", "Paid acquisition", [240000, 720000, 2160000], [216000, 628800, 1975200]),
      line("salaries", "Salaries and benefits", [186000, 558000, 1674000], [180420, 541300, 1646100]),
      line("events", "Events and sponsorships", [140000, 260000, 700000], [130200, 235800, 633000]),
      line("content", "Content and design", [58000, 174000, 522000], [51620, 160100, 486000]),
      line("tools", "Marketing tools", [22000, 66000, 198000], [22880, 68640, 202400]),
    ],
  },
  {
    id: "customer-success",
    name: "Customer success",
    owner: { name: "Hannah Walsh" },
    lines: [
      line("salaries", "Salaries and benefits", [292000, 876000, 2628000], [303680, 905180, 2668900]),
      line("onboarding", "Onboarding services", [44000, 132000, 396000], [56760, 163240, 466800]),
      line("tooling", "Support tooling", [26000, 78000, 234000], [28080, 84240, 242340]),
      line("training", "Training", [9000, 27000, 81000], [7380, 16740, 55260]),
    ],
  },
  {
    id: "product-design",
    name: "Product and design",
    owner: { name: "Jasmine Brooks" },
    lines: [
      line("salaries", "Salaries and benefits", [342000, 1026000, 3078000], [345420, 1032840, 3054100]),
      line("research", "Research panels", [18000, 54000, 162000], [15840, 49140, 149000]),
      line("tools", "Design tools", [11000, 33000, 99000], [10560, 31680, 97700]),
    ],
  },
];
