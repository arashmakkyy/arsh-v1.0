import type { DnsRecord, VerifyResult } from "./types";

export const delay = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(resolve, ms);
    signal?.addEventListener(
      "abort",
      () => {
        window.clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });

export async function simulatedVerify(
    _domain: string,
    current: DnsRecord[],
    { signal, attempt, run }: { signal: AbortSignal; attempt: number; run: number },
  ): Promise<VerifyResult> {
    await delay(650, signal);
    const byType = (type: string) => current.find((r) => r.type === type);
    const cname = byType("CNAME") ?? current[0]!;
    const rest = current.filter((r) => r.id !== cname.id);
    if (run <= 1 && attempt === 1) {
      return {
        records: current.map((r) => ({
          id: r.id,
          status: r.id === cname.id ? "missing" : "valid",
        })),
        regions: { propagated: 4, total: 12 },
      };
    }
    if (run <= 1) {
      return {
        records: [
          {
            id: cname.id,
            status: "invalid",
            found: "104.21.48.112",
            fix: "Set the Cloudflare proxy status to DNS only.",
          },
          ...rest.map((r) => ({ id: r.id, status: "valid" as const })),
        ],
        regions: { propagated: 12, total: 12 },
      };
    }
    if (attempt === 1) {
      return {
        records: current.map((r) => ({
          id: r.id,
          status: r.id === cname.id ? "missing" : "valid",
        })),
        regions: { propagated: 9, total: 12 },
      };
    }
    return {
      records: current.map((r) => ({ id: r.id, status: "valid" as const })),
      regions: { propagated: 12, total: 12 },
    };
}

