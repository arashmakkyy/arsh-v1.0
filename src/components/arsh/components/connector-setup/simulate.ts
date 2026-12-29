import type { ConnectReport, ConnectResult, Connector } from "./types";

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Cancelled", "AbortError"));
      },
      { once: true },
    );
  });

/** Built-in simulated OAuth + first sync. Salesforce needs admin approval once. */
export async function simulateConnect(
  connector: Connector,
  attempts: Map<string, number>,
  ctx: { signal: AbortSignal; report: (update: ConnectReport) => void },
): Promise<ConnectResult> {
  const attempt = (attempts.get(connector.id) ?? 0) + 1;
  attempts.set(connector.id, attempt);
  ctx.report({ phase: "authorizing", synced: 0 });
  await wait(950, ctx.signal);
  if (connector.id === "salesforce" && attempt === 1) {
    throw new Error("Needs admin approval");
  }
  const total = connector.sync?.count ?? 0;
  ctx.report({ phase: "syncing", synced: 0 });
  const started = performance.now();
  const duration = 1500;
  while (performance.now() - started < duration) {
    if (ctx.signal.aborted) throw new DOMException("Cancelled", "AbortError");
    const t = Math.min(1, (performance.now() - started) / duration);
    const eased = 1 - Math.pow(1 - t, 2);
    ctx.report({ phase: "syncing", synced: Math.round(total * eased) });
    await wait(50, ctx.signal);
  }
  ctx.report({ phase: "syncing", synced: total });
  return {
    account: connector.account ?? connector.host,
    scopes: connector.scopes,
    synced: total,
  };
}

export async function simulateDisconnect(signal: AbortSignal): Promise<void> {
  await wait(450, signal);
}

export const formatCount = (n: number) => n.toLocaleString("en-US");

export const fillAssistant = (text: string, assistantName: string) =>
  text.replaceAll("{assistant}", assistantName);
