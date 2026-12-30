import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_LABELS,
  defaultRecords,
  isValidDomain,
  normalizeDomain,
  type Certificate,
  type DnsRecord,
  type DomainPhase,
  type DomainVerifyProps,
} from "./types";
import type { RowState } from "./rows";
import { delay, simulatedVerify } from "./simulate";

export function useDomainVerify(props: DomainVerifyProps) {
const {
  defaultDomain = "app.acme.com",
  getRecords,
  verify,
  issueCertificate,
  pollInterval,
  onPhaseChange,
  onVerified,
  onRemove,
} = props;
const labels = useMemo(
  () => ({ ...DEFAULT_LABELS, ...props.labels }),
  [props.labels],
);
const simulated = !getRecords && !verify && !issueCertificate;
const autoPlay = props.autoPlay ?? simulated;
const [playing, setPlaying] = useState(autoPlay);
const [visible, setVisible] = useState(true);
const [phase, setPhaseState] = useState<DomainPhase>("enter");
const [input, setInput] = useState(defaultDomain);
const [domain, setDomain] = useState("");
const [records, setRecords] = useState<DnsRecord[]>(() =>
  defaultRecords(normalizeDomain(defaultDomain) || "app.acme.com"),
);
const [rows, setRows] = useState<Record<string, RowState>>({});
const [certificate, setCertificate] = useState<Certificate | null>(null);
const [issuing, setIssuing] = useState(false);
const [error, setError] = useState(false);
const [announcement, setAnnouncement] = useState("");
const rootRef = useRef<HTMLElement>(null);
const abortRef = useRef<AbortController | null>(null);
const runRef = useRef(0);
const phaseRef = useRef(phase);
phaseRef.current = phase;

const setPhase = useCallback(
  (next: DomainPhase) => {
    setPhaseState(next);
    onPhaseChange?.(next);
  },
  [onPhaseChange],
);

useEffect(() => {
  const node = rootRef.current;
  if (!node) return;
  const observer = new IntersectionObserver(
    ([entry]) => setVisible(entry?.isIntersecting ?? false),
    { threshold: 0.2 },
  );
  observer.observe(node);
  return () => observer.disconnect();
}, []);

useEffect(() => () => abortRef.current?.abort(), []);

const announce = useCallback(
  (text: string) => {
    setAnnouncement(
      simulated ? `${text} Simulated, no DNS was queried.` : text,
    );
  },
  [simulated],
);

const addDomain = useCallback(async () => {
  const next = normalizeDomain(input);
  if (!isValidDomain(next)) {
    setError(true);
    announce(labels.invalidDomain);
    return;
  }
  setError(false);
  setDomain(next);
  setInput(next);
  setCertificate(null);
  setRows({});
  runRef.current = 0;
  setPhase("adding");
  const controller = new AbortController();
  abortRef.current = controller;
  try {
    const fetched = getRecords
      ? await getRecords(next, controller.signal)
      : await delay(750, controller.signal).then(() => defaultRecords(next));
    if (controller.signal.aborted) return;
    setRecords(fetched);
    setPhase("records");
    announce(
      `${next} added. Add ${fetched.length} DNS records, then verify.`,
    );
  } catch {
    if (!controller.signal.aborted) setPhase("enter");
  }
}, [announce, getRecords, input, labels.invalidDomain, setPhase]);

const runVerify = useCallback(async () => {
  const run = runRef.current + 1;
  runRef.current = run;
  setPhase("checking");
  announce(`Checking DNS for ${domain}.`);
  setRows((prev) =>
    Object.fromEntries(
      records.map((r) => [
        r.id,
        prev[r.id]?.status === "valid"
          ? prev[r.id]!
          : { status: "checking" as const },
      ]),
    ),
  );
  const controller = new AbortController();
  abortRef.current = controller;
  const interval = pollInterval ?? (simulated ? 800 : 5000);
  try {
    for (let attempt = 1; ; attempt++) {
      const result = verify
        ? await verify(domain, records, {
            signal: controller.signal,
            attempt,
            run,
          })
        : await simulatedVerify(domain, records, {
            signal: controller.signal,
            attempt,
            run,
          });
      if (controller.signal.aborted) return;
      const nextRows: Record<string, RowState> = {};
      for (const record of records) {
        const check = result.records.find((c) => c.id === record.id);
        nextRows[record.id] = check
          ? { status: check.status, check }
          : { status: "missing" };
      }
      const invalid = result.records.filter((c) => c.status === "invalid");
      const missing = result.records.some((c) => c.status === "missing");
      if (invalid.length > 0) {
        setRows(nextRows);
        setPhase("invalid");
        announce(labels.needsFix(invalid.length) + ".");
        return;
      }
      if (!missing) {
        setRows(nextRows);
        setPhase("verified");
        setIssuing(true);
        announce(`${domain} verified. Issuing the SSL certificate.`);
        const cert = issueCertificate
          ? await issueCertificate(domain, controller.signal)
          : await delay(1100, controller.signal).then(() => ({
              issuer: "Let's Encrypt",
              renews: "Jan 25, 2027",
            }));
        if (controller.signal.aborted) return;
        setCertificate(cert);
        setIssuing(false);
        announce(
          `SSL certificate issued by ${cert.issuer}. ${domain} is live.`,
        );
        onVerified?.(domain, cert);
        return;
      }
      setRows(
        Object.fromEntries(
          Object.entries(nextRows).map(([id, row]) => [
            id,
            row.status === "missing"
              ? { status: "checking" as const }
              : row,
          ]),
        ),
      );
      await delay(interval, controller.signal);
    }
  } catch {
    if (!controller.signal.aborted) setPhase("records");
  }
}, [
  announce,
  domain,
  issueCertificate,
  labels,
  onVerified,
  pollInterval,
  records,
  setPhase,
  simulated,
  simulatedVerify,
  verify,
]);

const reset = useCallback(() => {
  abortRef.current?.abort();
  if (domain) onRemove?.(domain);
  setDomain("");
  setCertificate(null);
  setIssuing(false);
  setRows({});
  setError(false);
  setPhase("enter");
}, [domain, onRemove, setPhase]);

useEffect(() => {
  if (!playing || !visible) return;
  const timers: Record<string, [number, () => void] | undefined> = {
    enter: [1400, () => void addDomain()],
    records: [2100, () => void runVerify()],
    invalid: [2300, () => void runVerify()],
    verified: certificate ? [3200, reset] : undefined,
  };
  const step = timers[phase];
  if (!step) return;
  const timer = window.setTimeout(step[1], step[0]);
  return () => window.clearTimeout(timer);
}, [addDomain, certificate, phase, playing, reset, runVerify, visible]);



return {
  labels, simulated, playing, setPlaying, visible, phase, input, setInput,
  domain, records, rows, certificate, issuing, error, setError, announcement,
  rootRef, addDomain, runVerify, reset,
};
}
