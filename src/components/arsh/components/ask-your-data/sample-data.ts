import { SERIES_COLORS, type AskYourDataResult } from "./types";

const [BLUE, PURPLE, AMBER, TEAL] = SERIES_COLORS as [string, string, string, string];

export const SAMPLE_SUGGESTIONS = [
  "Weekly signups by plan",
  "Monthly recurring revenue by region in 2026",
  "Monthly churn rate by plan since May",
];

export interface SampleAnswer {
  match: RegExp;
  sql: string;
  scanned: number;
  result: AskYourDataResult;
}

const money = (v: number) => `$${Math.round(v)}k`;
const pct = (v: number) => `${v.toFixed(1)}%`;

export const SAMPLE_ANSWERS: SampleAnswer[] = [
  {
    match: /signup|sign.?up|plan.*week|week.*plan/i,
    scanned: 1284,
    sql: `-- Weekly signups by plan, full weeks since August
select
  date_trunc('week', u.created_at)::date as week,
  p.name as plan,
  count(*) as signups
from users u
join subscriptions s on s.user_id = u.id
join plans p on p.id = s.plan_id
where u.created_at >= date '${2026}-08-03'
  and u.created_at < date_trunc('week', now())
group by 1, 2
order by 1, 2;`,
    result: {
      title: "Weekly signups by plan",
      subtitle: "Aug 3 to Oct 25 · 1,284 signups",
      categories: ["Aug 3", "Aug 10", "Aug 17", "Aug 24", "Aug 31", "Sep 7", "Sep 14", "Sep 21", "Sep 28", "Oct 5", "Oct 12", "Oct 19"],
      categoryLabel: "Week",
      series: [
        { id: "free", label: "Free", color: BLUE, values: [58, 61, 55, 63, 45, 60, 64, 59, 62, 57, 61, 56] },
        { id: "pro", label: "Pro", color: PURPLE, values: [24, 26, 27, 29, 25, 31, 33, 34, 36, 35, 38, 40] },
        { id: "team", label: "Team", color: AMBER, values: [9, 10, 11, 11, 12, 13, 14, 15, 16, 17, 18, 19] },
        { id: "enterprise", label: "Enterprise", color: TEAL, values: [2, 2, 3, 2, 3, 3, 4, 3, 4, 4, 5, 5] },
      ],
      insight: "Pro signups rose 67% since August.",
      rowCount: 48,
      durationMs: 214,
    },
  },
  {
    match: /revenue|mrr|recurring|region/i,
    scanned: 4750,
    sql: `-- Monthly recurring revenue by region in 2026
select
  date_trunc('month', i.period_start)::date as month,
  a.region,
  round(sum(i.amount_cents) / 100000.0) as mrr_usd_k
from invoices i
join accounts a on a.id = i.account_id
where i.status = 'paid'
  and i.period_start >= date '${2026}-01-01'
  and i.period_start < date '${2026}-10-01'
group by 1, 2
order by 1, 2;`,
    result: {
      title: "Monthly recurring revenue by region",
      subtitle: "Jan to Sep 2026 · $475k in September",
      categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"],
      categoryLabel: "Month",
      stacked: true,
      legendValue: "last",
      chart: "line",
      formatValue: money,
      series: [
        { id: "na", label: "North America", color: BLUE, values: [182, 189, 197, 204, 215, 223, 236, 244, 258] },
        { id: "eu", label: "Europe", color: PURPLE, values: [96, 101, 104, 111, 117, 124, 129, 138, 146] },
        { id: "apac", label: "Asia Pacific", color: AMBER, values: [31, 34, 38, 41, 47, 52, 58, 63, 71] },
      ],
      insight: "Asia Pacific revenue more than doubled to $71k.",
      rowCount: 27,
      durationMs: 386,
    },
  },
  {
    match: /churn/i,
    scanned: 940,
    sql: `-- Monthly churn rate on paid plans since May
select
  m.month,
  p.name as plan,
  round(100.0 * sum(m.churned) / nullif(sum(m.active_at_start), 0), 1) as churn_pct
from plan_metrics_monthly m
join plans p on p.id = m.plan_id
where m.month >= date '${2026}-05-01'
  and m.month < date '${2026}-10-01'
  and p.name <> 'Free'
group by 1, 2
order by 1, 2;`,
    result: {
      title: "Monthly churn rate by plan",
      subtitle: "May to Sep 2026 · paid plans",
      categories: ["May", "Jun", "Jul", "Aug", "Sep"],
      categoryLabel: "Month",
      stacked: false,
      legendValue: "last",
      chart: "line",
      formatValue: pct,
      series: [
        { id: "pro", label: "Pro", color: BLUE, values: [4.8, 4.6, 4.9, 4.2, 3.9] },
        { id: "team", label: "Team", color: PURPLE, values: [3.1, 2.9, 2.7, 2.6, 2.3] },
        { id: "enterprise", label: "Enterprise", color: AMBER, values: [1.2, 0.9, 1.1, 0.8, 0.7] },
      ],
      insight: "Churn fell across all paid plans.",
      rowCount: 15,
      durationMs: 172,
    },
  },
];

export function matchSample(question: string): SampleAnswer | undefined {
  return SAMPLE_ANSWERS.find((a) => a.match.test(question));
}
