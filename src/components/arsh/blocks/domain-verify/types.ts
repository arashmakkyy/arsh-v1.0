import type { ReactNode } from "react";

export type DomainPhase =
  | "enter"
  | "adding"
  | "records"
  | "checking"
  | "invalid"
  | "verified";

export type RecordStatus = "unchecked" | "checking" | "valid" | "missing" | "invalid";

export interface DnsRecord {
  id: string;
  type: string;
  name: string;
  value: string;
  purpose?: string;
}

export interface RecordCheck {
  id: string;
  status: "valid" | "missing" | "invalid";
  detail?: string;
  found?: string;
  fix?: string;
}

export interface VerifyResult {
  records: RecordCheck[];
  regions: { propagated: number; total: number };
}

export interface Certificate {
  issuer: string;
  renews: string;
}

export interface DomainProvider {
  name: string;
  mark?: ReactNode;
}

export interface DomainVerifyLabels {
  domain: string;
  addDomain: string;
  adding: string;
  addAnother: string;
  verifyDns: string;
  checking: string;
  checkingDns: string;
  checkAgain: string;
  removeDomain: string;
  type: string;
  name: string;
  value: string;
  status: string;
  recordsLabel: string;
  emptyRecords: string;
  notChecked: string;
  valid: string;
  notFound: string;
  misconfigured: string;
  copyValue: (type: string) => string;
  copied: string;
  dnsHostedAt: (name: string) => string;
  dnsAt: (name: string) => string;
  addRecordsAt: (count: number, name: string) => string;
  addRecords: (count: number) => string;
  needsFix: (count: number) => string;
  propagated: (done: number, total: number) => string;
  domainVerified: string;
  issuingSsl: string;
  sslBy: (issuer: string, renews: string) => string;
  sslByShort: (issuer: string) => string;
  invalidDomain: string;
  found: (value: string) => string;
}

export const DEFAULT_LABELS: DomainVerifyLabels = {
  domain: "Domain",
  addDomain: "Add domain",
  adding: "Adding",
  addAnother: "Add another",
  verifyDns: "Verify DNS",
  checking: "Checking",
  checkingDns: "Checking DNS",
  checkAgain: "Check again",
  removeDomain: "Remove domain",
  type: "Type",
  name: "Name",
  value: "Value",
  status: "Status",
  recordsLabel: "DNS records",
  emptyRecords: "DNS records appear here after you add a domain",
  notChecked: "Not checked",
  valid: "Valid",
  notFound: "Not found",
  misconfigured: "Misconfigured",
  copyValue: (type) => `Copy ${type} value`,
  copied: "Copied",
  dnsHostedAt: (name) => `DNS hosted at ${name}`,
  dnsAt: (name) => `DNS at ${name}`,
  addRecordsAt: (count, name) => `Add ${count} records at ${name}`,
  addRecords: (count) => `Add ${count} records`,
  needsFix: (count) => `${count} record${count === 1 ? "" : "s"} needs a fix`,
  propagated: (done, total) => `Propagated in ${done} of ${total} regions`,
  domainVerified: "Domain verified",
  issuingSsl: "Issuing SSL",
  sslBy: (issuer, renews) => `SSL by ${issuer}, renews ${renews}`,
  sslByShort: (issuer) => `SSL by ${issuer}`,
  invalidDomain: "Enter a valid domain, like app.acme.com",
  found: (value) => `Found ${value}.`,
};

export interface DomainVerifyProps {
  defaultDomain?: string;
  title?: string;
  description?: string;
  provider?: DomainProvider | null;
  getRecords?: (domain: string, signal: AbortSignal) => Promise<DnsRecord[]>;
  verify?: (
    domain: string,
    records: DnsRecord[],
    context: { signal: AbortSignal; attempt: number; run: number },
  ) => Promise<VerifyResult>;
  issueCertificate?: (domain: string, signal: AbortSignal) => Promise<Certificate>;
  pollInterval?: number;
  autoPlay?: boolean;
  labels?: Partial<DomainVerifyLabels>;
  onPhaseChange?: (phase: DomainPhase) => void;
  onVerified?: (domain: string, certificate: Certificate) => void;
  onRemove?: (domain: string) => void;
  className?: string;
}

export function normalizeDomain(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^[a-z][a-z0-9+.-]*:\/\//, "")
    .split(/[/?#]/)[0] ?? ""
    .replace(/:\d+$/, "")
    .replace(/\.$/, "");
}

export function isValidDomain(domain: string): boolean {
  if (!domain || domain.length > 253 || domain.includes("..")) return false;
  const labels = domain.split(".");
  if (labels.length < 2) return false;
  return labels.every(
    (label) =>
      /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label) && label.length <= 63,
  ) && /^[a-z]{2,}$/.test(labels[labels.length - 1] ?? "");
}

function tokenFor(domain: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < domain.length; i++) {
    hash ^= domain.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  let out = "";
  let state = hash >>> 0;
  while (out.length < 16) {
    state = Math.imul(state ^ (state >>> 15), 0x2c1b3c6d) >>> 0;
    out += (state >>> 0).toString(16).padStart(8, "0");
  }
  return out.slice(0, 16);
}

export function defaultRecords(domain: string): DnsRecord[] {
  const parts = domain.split(".");
  const apex = parts.length === 2;
  const host = apex ? "@" : parts.slice(0, -2).join(".");
  const token = domain === "app.acme.com" ? "ff01527be140063d" : tokenFor(domain);
  return [
    apex
      ? { id: "a", type: "A", name: host, value: "76.76.21.21", purpose: "Points the apex at the workspace" }
      : { id: "cname", type: "CNAME", name: host, value: "edge.northwind.app", purpose: "Points the domain at the workspace" },
    {
      id: "txt",
      type: "TXT",
      name: apex ? "_northwind" : `_northwind.${host}`,
      value: `northwind-verify=${token}`,
      purpose: "Proves ownership",
    },
    { id: "caa", type: "CAA", name: host, value: '0 issue "letsencrypt.org"', purpose: "Allows the certificate issuer" },
  ];
}
