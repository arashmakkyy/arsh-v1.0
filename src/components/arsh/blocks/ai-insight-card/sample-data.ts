import { formatMoneyK, type Insight, type InsightFollowUp, type InsightMetric } from "./types";

export const sampleMetric: InsightMetric = {
  label: "Net revenue",
  period: "Oct 20 to 26",
  value: 482.1,
  previous: 515.1,
  comparisonLabel: "vs last week",
  series: [74.8, 66.1, 73.2, 69.0, 70.6, 60.4, 68.0],
  previousSeries: [76.2, 78.9, 77.4, 75.8, 74.1, 66.3, 66.4],
  points: [
    "Mon, Oct 20",
    "Tue, Oct 21",
    "Wed, Oct 22",
    "Thu, Oct 23",
    "Fri, Oct 24",
    "Sat, Oct 25",
    "Sun, Oct 26",
  ],
  legend: { current: "This week", previous: "Last week" },
  format: formatMoneyK,
};

export const sampleInsight: Insight = {
  segments: [
    { text: "EMEA renewals fell from 41 to 23. ", driver: "renewals" },
    { text: "Failed payments cost $11.8k, while ", driver: "failed" },
    { text: "overages recovered $3.4k.", driver: "overages" },
  ],
  drivers: [
    { id: "renewals", label: "Annual renewals, EMEA", delta: -24.6, point: 1 },
    { id: "failed", label: "Failed payments, NA", delta: -11.8, point: 3 },
    { id: "overages", label: "Enterprise overages", delta: 3.4, point: 6 },
  ],
};

export const sampleFollowUps: InsightFollowUp[] = [
  {
    id: "quarter",
    label: "Compare to last quarter",
    insight: {
      segments: [
        {
          text: "This week is $13.2k above the Q3 weekly average of $468.9k. ",
        },
        {
          text: "New business in North America ran ahead from Monday, ",
          driver: "new-business",
        },
        {
          text: "and Enterprise expansion landed on Sunday. ",
          driver: "expansion",
        },
        {
          text: "Only failed card payments on Thursday fell below the Q3 pace.",
          driver: "failed-q3",
        },
      ],
      drivers: [
        { id: "new-business", label: "New business, NA", delta: 9.8, point: 0 },
        { id: "expansion", label: "Expansion, Enterprise", delta: 6.6, point: 6 },
        { id: "failed-q3", label: "Failed payments, NA", delta: -3.2, point: 3 },
      ],
    },
  },
  {
    id: "plan",
    label: "Break down by plan",
    insight: {
      segments: [
        {
          text: "Team carried the decline, down $26.9k as EMEA renewals lapsed on Tuesday. ",
          driver: "team",
        },
        {
          text: "Pro slipped $9.5k, mostly from failed payments on Thursday. ",
          driver: "pro",
        },
        {
          text: "Enterprise grew $3.4k on overage invoices billed Sunday.",
          driver: "enterprise",
        },
      ],
      drivers: [
        { id: "team", label: "Team plan", delta: -26.9, point: 1 },
        { id: "pro", label: "Pro plan", delta: -9.5, point: 3 },
        { id: "enterprise", label: "Enterprise plan", delta: 3.4, point: 6 },
      ],
    },
  },
];
