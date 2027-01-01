export type DayStatus = "operational" | "degraded" | "major";

export interface ServiceDay {
  status: DayStatus;
  /** Incident title shown in the day tooltip, when the day was not clean. */
  incident?: string;
  minutes?: number;
}

export interface Service {
  id: string;
  name: string;
  uptime: string;
  /** Uptime shown while the simulated webhook incident is active. */
  incidentUptime?: string;
  target: number;
  axisMax: number;
  axisStep: number;
  p50: number[];
  p95: number[];
  days: ServiceDay[];
}

export interface IncidentUpdate {
  label: string;
  time: string;
  body: string;
}

export interface Incident {
  id: string;
  severity: "major" | "degraded";
  title: string;
  meta: string;
  updates: IncidentUpdate[];
}

/** First day of the 90-day strip; day 89 is Sep 22, labelled "Today". */
export const STRIP_START = Date.UTC(2026, 5, 25);

function days(incidents: Record<number, Omit<ServiceDay, "status"> & { status: DayStatus }>): ServiceDay[] {
  return Array.from({ length: 90 }, (_, index) => incidents[index] ?? { status: "operational" });
}

export const SERVICES: Service[] = [
  {
    id: "api",
    name: "API",
    uptime: "99.95%",
    target: 400,
    axisMax: 500,
    axisStep: 100,
    p50: [101, 99, 99, 97, 99, 101, 94, 96, 96, 92, 92, 88, 86, 81, 83, 82, 76, 74, 77, 76, 78, 73, 70, 72, 73, 70, 70, 76, 74, 77, 79, 77, 79, 78, 76, 83, 87, 89, 94, 90, 88, 92, 90, 92, 94, 100, 96, 97],
    p95: [265, 262, 250, 253, 266, 244, 240, 224, 236, 237, 233, 209, 190, 192, 178, 197, 229, 160, 212, 163, 168, 169, 173, 158, 164, 174, 152, 168, 161, 183, 188, 191, 181, 187, 183, 194, 205, 264, 216, 229, 207, 217, 225, 235, 225, 241, 232, 244],
    days: days({
      14: { status: "degraded", incident: "Increased API and webhook latency", minutes: 46 },
      84: { status: "major", incident: "Elevated error rates on the API", minutes: 23 },
    }),
  },
  {
    id: "dashboard",
    name: "Dashboard",
    uptime: "99.94%",
    target: 1000,
    axisMax: 1250,
    axisStep: 250,
    p50: [249, 257, 254, 246, 244, 246, 236, 232, 233, 234, 227, 224, 227, 208, 199, 188, 188, 180, 176, 188, 186, 175, 187, 190, 193, 195, 182, 180, 183, 179, 176, 185, 187, 205, 206, 206, 213, 208, 214, 226, 232, 228, 239, 245, 243, 248, 237, 231],
    p95: [546, 581, 612, 603, 581, 560, 537, 546, 474, 504, 494, 438, 455, 398, 388, 344, 363, 334, 331, 408, 484, 368, 390, 385, 498, 398, 352, 394, 350, 387, 364, 378, 495, 514, 398, 414, 384, 404, 414, 456, 479, 541, 524, 511, 594, 545, 536, 554],
    days: days({
      70: { status: "degraded", incident: "Dashboard charts loading slowly", minutes: 72 },
    }),
  },
  {
    id: "webhooks",
    name: "Webhooks",
    uptime: "99.94%",
    incidentUptime: "99.91%",
    target: 750,
    axisMax: 1000,
    axisStep: 200,
    p50: [141, 144, 145, 149, 146, 140, 141, 141, 138, 134, 131, 127, 125, 125, 127, 117, 111, 106, 105, 108, 106, 112, 117, 118, 120, 116, 116, 110, 113, 119, 123, 128, 122, 128, 130, 129, 135, 140, 144, 136, 134, 141, 145, 146, 147, 146, 144, 144],
    p95: [413, 399, 384, 441, 429, 399, 364, 377, 342, 347, 324, 340, 328, 391, 316, 278, 259, 283, 265, 353, 246, 290, 287, 298, 305, 292, 286, 265, 273, 299, 311, 306, 397, 294, 320, 400, 356, 362, 370, 381, 336, 366, 405, 389, 395, 383, 420, 400, 400],
    days: days({
      14: { status: "degraded", incident: "Increased API and webhook latency", minutes: 46 },
      57: { status: "degraded", incident: "Webhook retries paused", minutes: 38 },
    }),
  },
  {
    id: "auth",
    name: "Auth",
    uptime: "99.99%",
    target: 300,
    axisMax: 400,
    axisStep: 100,
    p50: [65, 67, 67, 65, 64, 62, 63, 61, 59, 61, 58, 56, 55, 56, 55, 53, 55, 55, 52, 54, 52, 49, 49, 51, 52, 51, 51, 49, 53, 53, 54, 55, 56, 57, 59, 59, 58, 59, 61, 64, 65, 67, 66, 65, 64, 64, 62, 63],
    p95: [150, 166, 153, 157, 164, 154, 147, 141, 138, 137, 120, 112, 118, 107, 113, 103, 156, 119, 108, 106, 105, 107, 108, 109, 114, 116, 107, 134, 119, 102, 121, 105, 121, 121, 130, 119, 124, 131, 142, 131, 136, 148, 165, 152, 151, 162, 156, 157],
    days: days({
      42: { status: "major", incident: "SAML sign-in failures", minutes: 17 },
    }),
  },
];

/** Webhooks latency while the simulated incident is active (last 4 points spike). */
export const SIMULATED_WEBHOOKS = {
  axisMax: 2500,
  axisStep: 500,
  p50: [...(SERVICES[2]?.p50 ?? []).slice(0, 44), 146, 172, 362, 490],
  p95: [...(SERVICES[2]?.p95 ?? []).slice(0, 44), 432, 786, 1884, 2040],
};

export const INCIDENTS: Incident[] = [
  {
    id: "api-errors",
    severity: "major",
    title: "Elevated error rates on the API",
    meta: "Sep 17 · 23 min",
    updates: [
      { label: "Resolved", time: "09:58 UTC", body: "Error rates have been normal for 20 minutes. Pool limits are raised on every cluster and saturation now pages on call." },
      { label: "Monitoring", time: "09:35 UTC", body: "A fix is deployed and errors are falling. We are watching the us-east-1 cluster." },
      { label: "Identified", time: "09:21 UTC", body: "A connection pool limit on the primary database rejected new requests during a traffic peak." },
      { label: "Investigating", time: "09:12 UTC", body: "Some API requests in us-east-1 return 503 errors." },
    ],
  },
  {
    id: "dashboard-charts",
    severity: "degraded",
    title: "Dashboard charts loading slowly",
    meta: "Sep 3 · 72 min",
    updates: [
      { label: "Resolved", time: "15:17 UTC", body: "Chart queries are back to their usual speed after the reporting index finished rebuilding." },
      { label: "Identified", time: "14:40 UTC", body: "A reporting index was rebuilt during business hours, which slowed chart queries." },
      { label: "Investigating", time: "14:05 UTC", body: "Analytics charts take up to 20 seconds to load." },
    ],
  },
  {
    id: "webhook-retries",
    severity: "degraded",
    title: "Webhook retries paused",
    meta: "Aug 21 · 38 min",
    updates: [
      { label: "Resolved", time: "04:18 UTC", body: "Every queued retry has been delivered. No events were lost." },
      { label: "Identified", time: "03:52 UTC", body: "A stuck worker stopped the retry queue. Retries resume after a restart." },
      { label: "Investigating", time: "03:40 UTC", body: "Failed deliveries are not being retried." },
    ],
  },
  {
    id: "saml-signin",
    severity: "major",
    title: "SAML sign-in failures",
    meta: "Aug 6 · 17 min",
    updates: [
      { label: "Resolved", time: "11:43 UTC", body: "Sign-in works again for every identity provider after we rolled back a certificate change." },
      { label: "Investigating", time: "11:26 UTC", body: "People who sign in with SAML see an invalid signature error." },
    ],
  },
  {
    id: "api-webhook-latency",
    severity: "degraded",
    title: "Increased API and webhook latency",
    meta: "Jul 9 · 46 min",
    updates: [
      { label: "Resolved", time: "18:48 UTC", body: "Latency is back within target. The tenant now has its own cache partition." },
      { label: "Identified", time: "18:15 UTC", body: "One tenant saturated the shared cache in eu-west-1." },
      { label: "Investigating", time: "18:02 UTC", body: "API responses and webhook deliveries are slower than usual." },
    ],
  },
];

export const SIMULATED_INCIDENT: Incident = {
  id: "delayed-webhooks",
  severity: "degraded",
  title: "Delayed webhook deliveries",
  meta: "Today · 34 min so far",
  updates: [
    {
      label: "Investigating",
      time: "14:32 UTC",
      body: "Deliveries to endpoints in eu-west-1 arrive up to 6 minutes late. No events have been dropped.",
    },
  ],
};

export function dayLabel(index: number): string {
  const date = new Date(STRIP_START + index * 86_400_000);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function dayPercent(day: ServiceDay): string {
  if (!day.minutes) return "100.00%";
  return `${(((1440 - day.minutes) / 1440) * 100).toFixed(2)}%`;
}
